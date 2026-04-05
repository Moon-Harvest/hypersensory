# Hypersensory
**Real-time Burp Suite Scope Detection for Firefox**

Hypersensory is a lightweight Firefox extension designed for bug bounty hunters and penetration testers. It monitors your active tab and cross-references the URL against your **Burp Suite Project Configuration** files, providing instant visual feedback on whether an asset is authorized for testing.

---

## Features
* **Three-State Detection:** *
    * **IN**: Asset matches an include rule.
    * **OUT**: Asset is explicitly excluded.
    * **?**: Asset is unknown/neutral.
* **Multi-Config Support:** Load multiple `.json` files for different programs simultaneously.

## Installation
1. Clone this repository.
2. Open Firefox and navigate to `about:debugging`.
3. Click **"This Firefox"** -> **"Load Temporary Add-on..."**.
4. Select the `manifest.json` from this directory.

## Usage (example)
1. Download a `.json` BurpSuite configuration file from the Scope section in a HackerOne program.
2. Open Hypersensory **Options** (via the extension settings).
3. Upload your JSON file.
4. Browse as usual; the icon and popup will update in real-time.

## License
Distributed under the **MIT License**. See `LICENSE` for more information.
