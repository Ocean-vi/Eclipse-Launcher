<p align="center">
  <img src="docs/img/mark.png" width="96" height="96" alt="">
</p>

<h1 align="center">Eclipse Launcher</h1>

<p align="center">
  A Minecraft launcher for Windows. Make an instance for any version, add mods and modpacks from five sites, and play.
</p>

<p align="center">
  <a href="https://github.com/Ocean-vi/Eclipse-Launcher/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/Ocean-vi/Eclipse-Launcher?label=download&color=5ac8fa&style=for-the-badge"></a>
  <a href="https://ocean-vi.github.io/Eclipse-Launcher/"><img alt="Website" src="https://img.shields.io/badge/website-ocean--vi.github.io-0a1a2e?style=for-the-badge"></a>
</p>

![The launcher's library](docs/img/library.webp)

## Download

Get **`Eclipse-Launcher-<version>-setup.exe`** from the [latest release](https://github.com/Ocean-vi/Eclipse-Launcher/releases/latest) and run it.

- Windows 10 or 11, 64-bit. About 45 MB.
- It installs for your account only, so it doesn't ask for admin.
- The installer isn't code-signed yet, so Windows SmartScreen may warn you. Choose **More info**, then **Run anyway**.
- The launcher updates itself after that. When a new version is out it offers to install it, and it checks the update's signature first.

## What it does

**Instances.** Each instance is its own Minecraft, with its own version, mods, worlds, Java and memory.
- Vanilla, Fabric, Quilt, Forge or NeoForge, on any release or snapshot.
- The right Java downloads by itself for each version.
- Each instance has tabs for its worlds, servers, screenshots and logs. You can back up a world or join a server in one click.

**Mods and modpacks.**
- Mods, resource packs and shaders come from Modrinth and CurseForge. Mods your pick needs are installed with it.
- Modpacks come from Modrinth, CurseForge, FTB, ATLauncher and Technic.
- Filter a mod's versions by loader and Minecraft version. Click a screenshot to zoom in.
- Turn a mod off without deleting it, or check every mod for updates at once.
- Some mod authors block other apps from downloading their files. When a pack has mods like that, the launcher gives you a link for each one, and moves the files into place when you download them.

**See which mods work together.** Tick the mods you want while you browse. The launcher shows every Minecraft version and loader they all run on, and can make an instance with all of them in one go.

![Picked mods and the versions they all work on](docs/img/compat.webp)

**Bring your instances with you.**
- Import instances from the CurseForge app, Prism Launcher, MultiMC, the Minecraft Launcher, ATLauncher, GDLauncher and the Modrinth App, worlds and all.
- Export any instance as a Modrinth pack, a CurseForge pack or a server pack.
- Shared settings keep your controls, video and sound the same in every instance.

**Make it yours.** Pick from five themes and eight animated backgrounds, and adjust the frosted glass.

| | |
|---|---|
| ![An instance's mods](docs/img/instance.webp) | ![Browsing mods](docs/img/browse.webp) |

## Accounts

Sign in with the Microsoft account that owns Minecraft: Java Edition to play from the launcher.

You can also skip signing in. The launcher then hands each game over to the official Minecraft Launcher, which signs you in itself. The launcher never reads the official launcher's login.

## Good to know

- **Your instances** are in `%APPDATA%\EclipseLauncher`. Uninstalling or reinstalling keeps them.
- **CurseForge** needs a free API key from [console.curseforge.com](https://console.curseforge.com). Enter it under **Settings → Integrations**. Modrinth, FTB, ATLauncher and Technic need nothing.
- **Eclipse** is also a visuals mod for Minecraft 26.3 on Fabric. The launcher comes with it, and any 26.3 Fabric instance can turn it on or off with one switch. It's never added without you turning it on.
- **Windows only** for now.

## Problems

[Open an issue](https://github.com/Ocean-vi/Eclipse-Launcher/issues) with what you did and what happened. The instance's **Logs** tab has the log to attach.

---

<sub>This repository holds the launcher's releases and website. Eclipse Launcher is not an official Minecraft product. It is not approved by or associated with Mojang or Microsoft.</sub>
