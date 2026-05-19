# Hyprland Config

Tokyo Night themed Hyprland setup with ags v3 bar, fuzzel launcher, and swayidle.

## Includes

- **hypr/** — Hyprland config (keybinds, monitor, decorations)
- **ags/** — GTK bar (workspaces, clock, system tray, volume, CPU/RAM, power menu)
- **fuzzel/** — App launcher with Tokyo Night theme

## Quick Install

```bash
git clone https://github.com/PerfLite/hyprland-config.git ~/hyprland-config
cd ~/hyprland-config
chmod +x setup.sh && ./setup.sh
```

Then add to `hyprland.conf`:
```
exec-once = env PATH=~/.config/ags/node_modules/.bin:/usr/local/bin:/usr/bin ags run --directory ~/.config/ags
exec-once = swayidle -w timeout 180 'brightnessctl -s set 10%' resume 'brightnessctl -r'
```

## Dependencies
ags, brightnessctl, fuzzel, jq, kitty, nm-applet, sass, swayidle, yad
