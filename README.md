<h1 align="center">old-laptop-new-job</h1>

<p align="center">
  <b>What is that old laptop still good for? Type what you know about it and find out.</b>
</p>

<p align="center">
  <img src="docs/demo.gif" width="820" alt="Typing the specs of a 2007 ThinkPad puts five stickers on its lid, one for each job it can do. Clicking a 4 GB memory stick makes six more appear.">
</p>

<p align="center">
  <a href="https://saadjaime23-droid.github.io/old-laptop-new-job/"><b>Try it with your laptop</b></a> &nbsp; | &nbsp; <a href="README.es.md">Leer en español</a>
</p>

There is nothing to install. It is one web page, and it works on your phone.

## What it does

- **Finds it a job.** Photo backup, retro console, smart home brain, ad blocker for the whole house, first computer for a kid: 14 so far. Each one says what to install and what the catch is.
- **Shows you how to set it up.** Every job has a step-by-step guide: which file to download, the key that opens the boot menu on your brand of laptop, and the commands ready to copy with your own address in them. Open it on your phone or print it, and tick the steps as you go.
- **Understands how people write.** `Dell Latitude 7490`, `ThinkPad T430 i5-3320M 8GB 500GB HDD`, `laptop 2009 3 gigas`, or the text of a second-hand ad.
- **Works with only the model.** It knows the year of the common Latitude, Precision, XPS, Inspiron, ThinkPad, EliteBook and ProBook laptops. For the rest it asks which Windows they came with. What you do not say is filled with what was usual that year, marked as a guess, and you can change it.
- **Shows what an upgrade is worth.** Click a memory stick or an SSD and see which stickers appear, before you spend anything.
- **Says no, and why.** "Its processor is missing an instruction this program requires" saves you an evening.
- **Shows its sources.** Every requirement links to the project's own page, with the date somebody checked it.
- **Makes a picture of your lid** to share.

<p align="center">
  <img src="docs/guide.png" width="620" alt="The guide for photo backup: 12 numbered steps with check marks, the boot key for a Lenovo and commands with a copy button.">
</p>

<p align="center">
  <img src="docs/jobs.png" width="820" alt="Three jobs as blocks of colour: ad blocker for the whole house, writing machine, and photo frame. Each one says what to install, what the catch is and has a button that opens its guide.">
</p>

## If you do not know the specs

Open the old laptop, choose **Or let the laptop tell us**, and paste a short script. You can read all of it first: [Windows](read/windows.ps1), [Mac and Linux](read/linux-mac.sh).

It reads the model, processor, memory and drive. It does not read names, files or serial numbers. Nothing is sent anywhere: the details travel after the `#` in the address, a part that browsers never send to a server.

## Without internet

[Download the page](https://saadjaime23-droid.github.io/old-laptop-new-job/) (File, Save) and put it on a USB stick. It is a single file with everything inside. Repair cafés, this is for you.

## How it decides

| It says | It means |
| --- | --- |
| Comfortably | Above the minimum, and above what we consider pleasant |
| Just enough | It meets the project's published minimum |
| With limits | It works in a reduced way, explained there |
| After an upgrade | Only memory or the drive is missing |
| We need one more detail | Nothing rules it out, but we would be guessing |

**What it cannot promise.** Minimums are what each project publishes. We have not installed all 14 on every laptop, and Wi-Fi or graphics on a particular model can still surprise you. The guides come from each project's own instructions, and nobody has followed all 14 from start to finish on a real laptop yet. If a step fails, [tell us](https://github.com/saadjaime23-droid/old-laptop-new-job/issues/new?template=tried-it.yml).

## Add a job

Each job is a small JSON file in [`jobs/`](jobs), in English and Spanish. [CONTRIBUTING.md](CONTRIBUTING.md) explains the fields. Corrections to a requirement are just as welcome: send the link.

## See also

- [LinuxPicker](https://linuxpicker.com) helps you choose a Linux system if you already know that is what you want.
- [Old-laptop-home-server](https://github.com/shameekvats/Old-laptop-home-server) is a full guide for turning a 32-bit netbook into a file server.

## About

Built with help from AI. MIT licensed. The typefaces, [Dela Gothic One](https://github.com/syakuzen/DelaGothic) and [Familjen Grotesk](https://github.com/Familjen-Sthlm/Familjen-Grotesk), are under the SIL Open Font License. The names of systems and programs belong to their owners, and none of them is behind this page.
