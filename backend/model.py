import cv2
import numpy as np
import torch
import os
import base64

# Pointing to the parent directory where SGP-6 root is
MODEL_PATH = os.path.join(os.path.dirname(__file__), "..", "unet_model.pth")

# Explicitly check for hardware acceleration
device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')

# Attempt to load the exact architecture from segmentation_models_pytorch
try:
    import segmentation_models_pytorch as smp
    if os.path.exists(MODEL_PATH):
        print(f"Initializing smp.Unet('resnet34') on {device.type.upper()} and loading weights from {MODEL_PATH}...")
        # We explicitly derived that this is a ResNet34 encoder with 3 output classes
        model = smp.Unet(encoder_name="resnet34", encoder_weights=None, in_channels=3, classes=3)
        
        # Load weights explicitly onto the resolved device
        state_dict = torch.load(MODEL_PATH, map_location=device)
        model.load_state_dict(state_dict)
        model.to(device)
        model.eval()
        print("Successfully wired your U-Net model!")
    else:
        print("unet_model.pth not found at", MODEL_PATH)
        model = None
except ImportError:
    print("segmentation_models_pytorch is not installed. Run: pip install segmentation-models-pytorch")
    model = None
except Exception as e:
    print(f"Failed to load unet_model.pth: {e}")
    model = None

def process_image(image_bytes):
    """
    Runs the raw image byte buffer through the U-net model utilizing GPU / Mixed Precision if available.
    Returns: A base64 PNG data URI of the segmented RGB image.
    """
    nparr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    if model is not None:
        try:
            # Calculate dynamic dimensions strictly preserving aspect ratio up to 1536x1536
            MAX_DIM = 1536
            H, W = img.shape[:2]
            scale = min(1.0, MAX_DIM / max(H, W))
            
            new_H = max(32, int(H * scale))
            new_W = max(32, int(W * scale))
            
            interp = cv2.INTER_AREA if scale < 1.0 else cv2.INTER_CUBIC
            resized = cv2.resize(img, (new_W, new_H), interpolation=interp)
            
            # Send tensor strictly into matching device
            input_tensor = torch.from_numpy(resized).permute(2, 0, 1).float().unsqueeze(0) / 255.0
            input_tensor = input_tensor.to(device)
            
            # Apply reflection padding to round up to the nearest multiple of 32
            # This mathematically eliminates U-Net boundary artifacts at the bottom/edges
            import torch.nn.functional as F
            pad_h = (32 - (new_H % 32)) % 32
            pad_w = (32 - (new_W % 32)) % 32
            
            if pad_h > 0 or pad_w > 0:
                # pad format is (left, right, top, bottom)
                input_tensor = F.pad(input_tensor, (0, pad_w, 0, pad_h), mode='reflect')
            
            with torch.no_grad():
                # Automatic mixed precision for CUDA (float16). 
                # On CPU, bfloat16 emulation is extremely slow, so default to standard float32.
                if device.type == 'cuda':
                    with torch.autocast(device_type='cuda', dtype=torch.float16):
                        output = model(input_tensor)
                else:
                    output = model(input_tensor)
            
            # Squeeze batch dimension, keeping shape [Channels, H, W]
            output = output.squeeze(0)
            
            # Crop the padding off to restore exact aspect ratio
            if pad_h > 0 or pad_w > 0:
                output = output[:, :new_H, :new_W]
            
            if output.shape[0] == 3:
                # Apply Softmax natively directly onto the PyTorch tensor (GPU C++ accelerated backend)
                probs = torch.softmax(output, dim=0).cpu().numpy()
                
                # Map probabilities to colors (BGR format for OpenCV)
                colored_map = np.zeros((probs.shape[1], probs.shape[2], 3), dtype=np.uint8)
                
                # Class 1: Traversable -> Green channel (Index 1 in BGR)
                colored_map[:, :, 1] = (probs[1] * 255).astype(np.uint8)
                # Class 2: Obstacle/Crater -> Red channel (Index 2 in BGR)
                # Boost visibility of small rocks by significantly enhancing their intensity
                colored_map[:, :, 2] = np.clip(probs[2] * 8.0 * 255, 0, 255).astype(np.uint8)
                
                out_img = colored_map
                
            elif output.shape[0] > 3:
                # Alternative large-class representation
                prediction = torch.argmax(output, dim=0).cpu().numpy()
                out_img = (prediction * (255 / output.shape[0])).astype(np.uint8)
                out_img = cv2.applyColorMap(out_img, cv2.COLORMAP_JET)
                
            else:
                # Grayscale
                out_img = output.cpu().numpy()
                if len(out_img.shape) == 3:
                    out_img = out_img[0]
                if out_img.max() <= 1.0:
                    out_img = (out_img * 255.0)
                out_img = out_img.clip(0, 255).astype(np.uint8)
                out_img = cv2.cvtColor(out_img, cv2.COLOR_GRAY2BGR)

            # Resize the output back to the original uploaded image dimensions
            final_display_img = cv2.resize(out_img, (img.shape[1], img.shape[0]), interpolation=cv2.INTER_NEAREST)
            
            # Encode to Base64 to send straight to frontend
            _, buffer = cv2.imencode('.png', final_display_img)
            b64_str = base64.b64encode(buffer).decode('utf-8')
            return f"data:image/png;base64,{b64_str}"
            
        except Exception as e:
            print(f"UNet inference failed: {e}")
            return None
    else:
        print("Model is not loaded. Cannot process image.")
        return None
