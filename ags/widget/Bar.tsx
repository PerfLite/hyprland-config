import app from "ags/gtk4/app"
import { Astal, Gtk, Gdk } from "ags/gtk4"
import { execAsync } from "ags/process"
import { createState, For, createBinding } from "gnim"
import Tray from "gi://AstalTray?version=0.1"
import Wp from "gi://AstalWp?version=0.1"
import Network from "gi://AstalNetwork?version=0.1"

function Workspaces() {
  const [state, setState] = createState({ activeId: 0, workspaces: [] })

  const update = async () => {
    try {
      const [wsData, activeData] = await Promise.all([
        execAsync(["hyprctl", "workspaces", "-j"]),
        execAsync(["hyprctl", "activeworkspace", "-j"]),
      ])
      const ws = JSON.parse(wsData).sort((a: any, b: any) => a.id - b.id).filter((w: any) => w.id > 0 && w.id <= 8)
      setState({ activeId: JSON.parse(activeData).id, workspaces: ws })
    } catch {}
  }

  update()
  setInterval(update, 500)

  const workspaces = state((s) => s.workspaces)

  return (
    <box spacing={2}>
      <For each={workspaces}>
        {(w: any) => {
          const activeId = state.peek().activeId
          let cls = "workspace-btn"
          if (w.windows > 0) cls += " occupied"
          if (w.id === activeId) cls += " active"
          const isActive = w.id === activeId
          return (
            <button
              class={cls}
              width_request={isActive ? 28 : -1}
              height_request={isActive ? 28 : -1}
              onClicked={() => execAsync(["hyprctl", "dispatch", "workspace", String(w.id)])}
            >
              <label label={String(w.id)} />
            </button>
          )
        }}
      </For>
    </box>
  )
}

function Clock() {
  const [time, setTime] = createState("")
  const [calText, setCal] = createState("")

  const update = async () => {
    try {
      setTime(await execAsync(["bash", "-c", "date '+%b %d %a  %H:%M' | sed 's/^мая/Май/; s/^янв/Янв/; s/^фев/Фев/; s/^мар/Мар/; s/^апр/Апр/; s/^июн/Июн/; s/^июл/Июл/; s/^авг/Авг/; s/^сен/Сен/; s/^окт/Окт/; s/^ноя/Ноя/; s/^дек/Дек/'"]))
    } catch {}
  }

  const updateCal = async () => {
    try {
      setCal(await execAsync(["cal"]))
    } catch {}
  }

  update()
  updateCal()
  setInterval(update, 1000)

  return (
    <menubutton class="clock-btn">
      <label class="clock" label={time} />
      <popover has_arrow={false} position={Gtk.PositionType.BOTTOM}>
        <box class="calendar-box">
          <label class="cal-text" label={calText} />
        </box>
      </popover>
    </menubutton>
  )
}

const browserClasses = ["zen", "firefox", "chromium", "chrome", "brave", "edge", "opera", "librewolf"]

function ActiveWindow() {
  const [title, setTitle] = createState("")

  const clean = (data: any) => {
    const cls = (data.class || "").toLowerCase()
    if (browserClasses.some((b) => cls.includes(b))) {
      return data.class || "Browser"
    }
    return data.title || ""
  }

  const update = async () => {
    try {
      const data = JSON.parse(await execAsync(["hyprctl", "activewindow", "-j"]))
      setTitle(clean(data))
    } catch {
      setTitle("")
    }
  }

  update()
  setInterval(update, 500)

  return <label class="title" label={title} ellipsize={3} max_width_chars={30} />
}

function KeyboardLayout() {
  const [layout, setLayout] = createState("🇺🇸")

  const update = async () => {
    try {
      const out = await execAsync(["bash", "-c", "hyprctl devices -j | jq -r '[.keyboards[] | select(.main == true) | .active_layout_index][0]'"])
      setLayout(idx(out) === 0 ? "🇺🇸" : "🇷🇺")
    } catch {
      try {
        const data = JSON.parse(await execAsync(["hyprctl", "devices", "-j"]))
        const kb = data.keyboards?.find((k: any) => k.main)
        if (kb) setLayout(kb.active_layout_index === 0 ? "🇺🇸" : "🇷🇺")
      } catch {}
    }
  }

  update()
  setInterval(update, 1000)

  return <label class="layout" label={layout} />
}

const idx = (s: string) => { const n = parseInt(s.trim()); return isNaN(n) ? 0 : n }

function Volume() {
  const speaker = Wp.get_default()?.get_default_speaker()

  if (!speaker) {
    return <label class="control-btn" label="墳 --" />
  }

  const volume = createBinding(speaker, "volume")
  const mute = createBinding(speaker, "mute")

  const volBtn = (
    <button
      class="control-btn"
      onClicked={() => speaker.set_mute(!speaker.get_mute())}
    >
      <label label={volume((v: number) => {
        const pct = Math.round(v * 100)
        const isMuted = mute.peek()
        const icon = isMuted ? "婢" : pct > 50 ? "墳" : ""
        return ` ${icon} ${pct}%`
      })} />
    </button>
  )

  const ctrl = Gtk.EventControllerScroll.new(
    Gtk.EventControllerScrollFlags.VERTICAL
  )
  ctrl.connect("scroll", (_, dx, dy) => {
    const vol = Math.max(0, Math.min(1, speaker.get_volume() - dy * 0.005))
    speaker.set_volume(vol)
  })
  volBtn.add_controller(ctrl)

  return volBtn
}

function CpuRam() {
  const [stats, setStats] = createState({ cpu: 0, mem: 0 })

  const update = async () => {
    try {
      const [cpuStr, memStr] = await Promise.all([
        execAsync(["sh", "-c", "top -bn1 | head -5"]),
        execAsync(["sh", "-c", "free -m | head -2"]),
      ])
      const cpuLine = cpuStr.split("\n").find(l => l.includes("%Cpu") || l.includes("Cpu(s)"))
      const cpu = cpuLine ? parseFloat(cpuLine.split(/\s+/)[1]) || 0 : 0

      const memLines = memStr.split("\n")
      const memParts = memLines[1]?.split(/\s+/) || []
      const memTotal = parseInt(memParts[1]) || 1
      const memUsed = parseInt(memParts[2]) || 0
      const memPct = Math.round((memUsed / memTotal) * 100)

      setStats({ cpu: Math.round(cpu), mem: memPct })
    } catch {}
  }

  update()
  setInterval(update, 3000)

  return (
    <box spacing={8} class="stats">
      <label class="stat-cpu" label={stats((s) => ` ${s.cpu}%`)} />
      <label class="stat-mem" label={stats((s) => ` ${s.mem}%`)} />
    </box>
  )
}

function NetworkWidget() {
  const net = Network.get_default()
  const [icon, setIcon] = createState("")

  const update = () => {
    const wifi = net.wifi
    const primary = net.primary
    if (wifi && primary === Network.Primary.WIFI) {
      setIcon(wifi.strength > 80 ? "" : "")
    } else if (primary === Network.Primary.WIRED) {
      setIcon("")
    } else {
      setIcon("")
    }
  }

  update()
  const wifiBind = net.connect("notify::primary", update)
  const wifiBind2 = net.connect("notify::wifi", update)
  // cleanup
  setInterval(update, 5000)

  return (
    <button class="control-btn" onClicked={() => execAsync(["nm-connection-editor"])}>
      <label label={icon} />
    </button>
  )
}

function SysTray() {
  const tray = Tray.get_default()
  const items = createBinding(tray, "items")
  const filtered = items((list: any[]) => list.filter((item: any) => {
    return !(item.title || "").toLowerCase().includes("happ")
  }))

  return (
    <box spacing={2} class="tray">
      <For each={filtered}>
        {(item: any) => (
          <button
            class="tray-item"
            onClicked={(self) => {
              const menu = Gtk.PopoverMenu.new_from_model(item.menu_model)
              if (item.action_group)
                menu.insert_action_group("dbusmenu", item.action_group)
              menu.set_parent(self)
              menu.popup()
            }}
          >
            <image gicon={item.gicon} />
          </button>
        )}
      </For>
    </box>
  )
}

function PowerWidget() {
  const mainBox = (
    <box orientation={Gtk.Orientation.VERTICAL} spacing={4}>
      <button class="power-btn" onClicked={() => { mainBox.visible = false; shutdownBox.visible = true }}>
        <label label="  Shutdown" />
      </button>
      <button class="power-btn" onClicked={() => { mainBox.visible = false; rebootBox.visible = true }}>
        <label label="  Reboot" />
      </button>
    </box>
  )

  const shutdownBox = (
    <box spacing={8} visible={false}>
      <button class="power-btn" onClicked={() => execAsync(["systemctl", "poweroff"])}>
        <label label="Yes" />
      </button>
      <button class="power-btn" onClicked={() => { shutdownBox.visible = false; mainBox.visible = true }}>
        <label label="No" />
      </button>
    </box>
  )

  const rebootBox = (
    <box spacing={8} visible={false}>
      <button class="power-btn" onClicked={() => execAsync(["systemctl", "reboot"])}>
        <label label="Yes" />
      </button>
      <button class="power-btn" onClicked={() => { rebootBox.visible = false; mainBox.visible = true }}>
        <label label="No" />
      </button>
    </box>
  )

  return (
    <menubutton class="control-btn">
      <label label="" />
      <popover has_arrow={false} position={Gtk.PositionType.BOTTOM}>
        <box class="power-menu" orientation={Gtk.Orientation.VERTICAL} spacing={6}>
          {mainBox}
          {shutdownBox}
          {rebootBox}
        </box>
      </popover>
    </menubutton>
  )
}

export default function Bar(gdkmonitor: Gdk.Monitor) {
  const { TOP, LEFT, RIGHT } = Astal.WindowAnchor

  return (
    <window
      visible
      name="bar"
      class="Bar"
      gdkmonitor={gdkmonitor}
      exclusivity={Astal.Exclusivity.EXCLUSIVE}
      anchor={TOP | LEFT | RIGHT}
      application={app}
    >
      <centerbox>
        <box $type="start" spacing={6}>
          <Workspaces />
          <box class="separator" />
          <ActiveWindow />
        </box>
        <box $type="center">
          <Clock />
        </box>
        <box $type="end" spacing={6} class="end-box">
          <KeyboardLayout />
          <CpuRam />
          <NetworkWidget />
          <Volume />
          <PowerWidget />
          <box class="separator" />
          <SysTray />
        </box>
      </centerbox>
    </window>
  )
}


