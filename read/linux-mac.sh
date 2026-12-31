# Reads: maker and model, processor, memory, main drive, and how it starts.
# It does not read your name, your files or any serial number, and it sends nothing.
(
esc() { printf '%s' "$1" | sed 's/%/%25/g; s/ /%20/g; s/&/%26/g; s/#/%23/g; s/+/%2B/g; s/(/%28/g; s/)/%29/g'; }
add() { [ -n "$2" ] && [ "$1=$2" != disk=0 ] && code="$code${code:+&}$1=$(esc "$2")"; }
code=
if [ "$(uname)" = Darwin ]; then
  add model "$(sysctl -n hw.model)"
  add cpu "$(sysctl -n machdep.cpu.brand_string)"
  case "$(sysctl -n hw.optional.x86_64 hw.optional.arm64 2>/dev/null)" in *1*) add bits 64 ;; esac
  add cores "$(sysctl -n hw.physicalcpu)"
  add ram "$(( $(sysctl -n hw.memsize) / 1073741824 ))"
  info=$(diskutil info / 2>/dev/null)
  add disk "$(printf '%s\n' "$info" | sed -n 's/.*(\([0-9]*\) Bytes).*/\1/p' | head -1 | awk '{printf "%.0f", $1/1e9}')"
  case "$info" in *"Solid State:"*Yes*) add ssd 1 ;; *"Solid State:"*No*) add ssd 0 ;; esac
  add uefi 1
  open=open
else
  d=/sys/class/dmi/id
  maker=$(cat $d/sys_vendor 2>/dev/null); name=$(cat $d/product_name 2>/dev/null)
  case "$maker" in *LENOVO*) name=$(cat $d/product_version 2>/dev/null) ;; esac
  add model "$(echo $maker $name)"
  add cpu "$(sed -n 's/^model name[^:]*: *//p' /proc/cpuinfo | head -1)"
  flags=" $(sed -n 's/^flags[^:]*: *//p' /proc/cpuinfo | head -1) "
  if [ "$flags" != "  " ]; then
    case "$flags" in *" lm "*) add bits 64 ;; *) add bits 32 ;; esac
    case "$flags" in *" sse4_1 "*) add sse41 1 ;; *) add sse41 0 ;; esac
  fi
  add cores "$(sed -n 's/^cpu cores[^:]*: *//p' /proc/cpuinfo | head -1)"
  add ram "$(awk '/MemTotal/ {g=$2/1048576; n=split("0.5 1 2 3 4 6 8 12 16 24 32 48 64 96 128", s, " "); for (i=1;i<=n;i++) if (s[i]>=g*0.995) {print s[i]; exit} printf "%.0f", g}' /proc/meminfo)"
  root=$(lsblk -no PKNAME "$(findmnt -no SOURCE / 2>/dev/null | sed 's/\[.*//')" 2>/dev/null | head -1)
  [ -n "$root" ] || root=$(lsblk -dno NAME,TYPE 2>/dev/null | awk '$2=="disk"{print $1; exit}')
  if [ -n "$root" ]; then
    add disk "$(lsblk -bdno SIZE "/dev/$root" | awk '{printf "%.0f", $1/1e9}')"
    case "$(lsblk -dno ROTA "/dev/$root" | tr -d ' ')" in 0) add ssd 1 ;; 1) add ssd 0 ;; esac
  fi
  if [ -d /sys/firmware/efi ]; then add uefi 1; else add uefi 0; fi
  open=xdg-open
fi
printf '\n%s\n\n' "$code"
$open "SITE#$code" >/dev/null 2>&1 || echo "Open this address: SITE#$code"
)
