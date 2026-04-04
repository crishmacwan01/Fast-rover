import torch
import segmentation_models_pytorch as smp
import traceback

print("Loading state dict...")
m = torch.load('../unet_model.pth', map_location='cpu')
print(f"Loaded {len(m.keys())} keys.")

def try_model(in_ch, out_ch, encoder='resnet34'):
    try:
        model = smp.Unet(encoder_name=encoder, encoder_weights=None, in_channels=in_ch, classes=out_ch)
        model.load_state_dict(m)
        print(f'SUCCESS: {encoder} | in_channels={in_ch} | classes={out_ch}')
        return True
    except Exception as e:
        print(f'FAILED: {encoder} | in_channels={in_ch} | classes={out_ch} -> {e}')
        return False

# Try exact matches based on layer names
success = try_model(3, 3)
if not success:
    try_model(1, 3)
    try_model(3, 1)
    try_model(1, 1)
    
# If all ResNet34 fail, let's try ResNet50 just in case our block counting was ambiguous
if not success:
    try_model(3, 3, 'resnet50')
