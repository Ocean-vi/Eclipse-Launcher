<p align="center">
  <img src="docs/img/mark.png" width="96" height="96" alt="">
</p>

<h1 align="center">Eclipse Launcher</h1>

<p align="center">
  A Minecraft launcher for Windows. Make an instance for any version, add mods and modpacks from five sites, and play.
</p>

<p align="center">
  <a href="https://github.com/Ocean-vi/Eclipse-Launcher/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/Ocean-vi/Eclipse-Launcher?label=download&color=ffffff&labelColor=000000&style=for-the-badge"></a>
  <a href="https://ocean-vi.github.io/Eclipse-Launcher/"><img alt="Website" src="https://img.shields.io/badge/website-ocean--vi.github.io-000000?style=for-the-badge"></a>
</p>

![The launcher's library](docs/img/library.webp)

## Download

Get **`Eclipse-Launcher-<version>-setup.exe`** from the [latest release](https://github.com/Ocean-vi/Eclipse-Launcher/releases/latest) and run it.

- Windows 10 or 11, 64-bit. About 50 MB.
- It installs for your account only, so it doesn't ask for admin.
- The installer isn't code-signed yet, so Windows SmartScreen may warn you. Choose **More info**, then **Run anyway**.
- The launcher updates itself after that. When a new version is out it offers to install it, and it checks the update's signature first.

## What it does

**Instances.** Each instance is its own Minecraft, with its own version, mods, worlds, Java and memory.
- Vanilla, Fabric, Quilt, Forge or NeoForge, on any release or snapshot.
- Play Horizon, the Rust rewrite of Minecraft 26.3, as its own kind of instance.
- Mods you added by hand are recognised, so they get names, icons and updates like the rest.
- Updates stay on the channel you chose: a release never "updates" to a beta.
- Star the instances you play most to keep them first, or put one on your desktop to start it with a double-click.

**Mods and modpacks.**
- Mods, resource packs and shaders come from Modrinth and CurseForge.
- Modpacks come from Modrinth, CurseForge, FTB, ATLauncher and Technic.
- Narrow Modrinth and CurseForge down by as many categories as you like.
- Some mod authors block other apps from downloading their files. When a pack has mods like that, the launcher gives you a link for each one, and moves the files into place when you download them.

**See which mods work together.** Tick the mods you want while you browse. The launcher shows every Minecraft version and loader they all run on, and can make an instance with all of them in one go.

![Picked mods and the versions they all work on](docs/img/compat.webp)

**Bring your instances with you.**
- Import instances from the CurseForge app, Prism Launcher, MultiMC, the Minecraft Launcher, ATLauncher, GDLauncher and the Modrinth App, worlds and all.
- Export any instance as a Modrinth pack, a CurseForge pack, or a server pack that leaves out client-only mods.
- Change a key bind or video setting in one instance and every other instance gets it too.

**Servers and crashes.** The Servers tab shows who's online, the ping and each server's message before you join. When the game crashes, the launcher says why in plain words and offers the fix, like finding a missing mod.

**Make it yours.** Pick from six themes and eight animated backgrounds, and adjust the frosted glass. You can [try them on the website](https://ocean-vi.github.io/Eclipse-Launcher/#look), which is drawn by the same code.

| | |
|---|---|
| ![An instance's mods](docs/img/instance.webp) | ![Browsing mods](docs/img/browse.webp) |

## Accounts

Sign in with the Microsoft account that owns Minecraft: Java Edition to play from the launcher.

You can also skip signing in. The launcher then hands each game over to the official Minecraft Launcher, which signs you in itself. The launcher never reads the official launcher's login.

## Good to know

- **Your instances** are in `%APPDATA%\EclipseLauncher`. Uninstalling or reinstalling keeps them.
- **CurseForge** needs a free API key from [console.curseforge.com](https://console.curseforge.com). Enter it under **Settings → Integrations**. Modrinth, FTB, ATLauncher and Technic need nothing.
- **Eclipse** is also a visuals mod for Minecraft 26.4, 26.3, 1.21.11, 1.21.1, 1.20.1 and 1.8.9 on Fabric ([see what it does](https://ocean-vi.github.io/Eclipse-Launcher/client.html)). The launcher comes with it, and any Fabric instance on one of those versions can turn it on or off with one switch. With it on, the launcher also adds Sodium, Lithium, FerriteCore, ImmediatelyFast and Entity Culling (not on 1.8.9). It's never added without you turning it on. Every Eclipse instance shares the same settings and profiles, and the launcher's **Eclipse** tab changes them while the game is closed.
- **Windows only** for now.

## Problems

[Open an issue](https://github.com/Ocean-vi/Eclipse-Launcher/issues) with what you did and what happened. The instance's **Logs** tab has the log to attach.

---

<sub>This repository holds the launcher's releases and website. Eclipse Launcher is not an official Minecraft product. It is not approved by or associated with Mojang or Microsoft.</sub>
