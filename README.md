# Hyprland Config

Конфиг Hyprland в Tokyo Night стиле с панелью на ags v3, лаунчером fuzzel и управлением питанием.

## Состав

- **hypr/** — конфиг Hyprland (клавиши, монитор, оформление)
- **ags/** — панель (рабочие столы, часы, трей, звук, CPU/RAM, меню питания)
- **fuzzel/** — лаунчер приложений в Tokyo Night

## Быстрая установка

```bash
git clone https://github.com/PerfLite/hyprland-config.git ~/hyprland-config
cd ~/hyprland-config
chmod +x setup.sh && ./setup.sh
```

После установки добавить в `hyprland.conf`:
```
exec-once = env PATH=~/.config/ags/node_modules/.bin:/usr/local/bin:/usr/bin ags run --directory ~/.config/ags
exec-once = swayidle -w timeout 180 'brightnessctl -s set 10%' resume 'brightnessctl -r'
```

## Зависимости
ags, brightnessctl, fuzzel, jq, kitty, nm-applet, sass, swayidle, yad
