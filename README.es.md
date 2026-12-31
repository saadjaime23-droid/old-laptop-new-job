<h1 align="center">old-laptop-new-job</h1>

<p align="center">
  <b>¿Para qué sirve todavía esa laptop vieja? Escribe lo que sepas de ella y averígualo.</b>
</p>

<p align="center">
  <img src="docs/demo.gif" width="820" alt="Al escribir los datos de una Dell vieja aparecen nueve calcomanías en la tapa, una por cada trabajo que puede hacer. Con 4 GB de memoria aparecen dos más.">
</p>

<p align="center">
  <a href="https://saadjaime23-droid.github.io/old-laptop-new-job/?lang=es"><b>Pruébalo con tu laptop</b></a> &nbsp; | &nbsp; <a href="README.md">Read in English</a>
</p>

No se instala nada. Es una sola página web y funciona en tu celular.

## Qué hace

- **Le busca trabajo.** Respaldo de fotos, consola retro, cerebro de la casa, bloqueador de anuncios, primera compu para un niño: van 14. Cada uno dice qué instalar, por dónde empezar y cuál es la desventaja.
- **Entiende como escribe la gente.** `ThinkPad T430 i5-3320M 8GB 500GB HDD`, `laptop 2009 3 gigas` o el texto de un anuncio de segunda mano.
- **Te dice cuánto vale una mejora.** Agrégale memoria o un SSD y mira qué calcomanías aparecen, antes de gastar.
- **Dice que no, y por qué.**
- **Enseña sus fuentes.** Cada requisito lleva a la página oficial del proyecto, con la fecha en que se revisó.
- **Crea una imagen de tu tapa** para compartir.

## Si no sabes qué tiene

Abre la página en la laptop vieja, elige **O deja que la laptop nos lo diga** y pega un script corto. Puedes leerlo completo antes: [Windows](read/windows.ps1), [Mac y Linux](read/linux-mac.sh).

Lee el modelo, el procesador, la memoria y el disco. No lee nombres, archivos ni números de serie, y no manda nada: los datos van después del `#` de la dirección, una parte que los navegadores nunca envían.

## Lo que no puede prometer

Los mínimos son los que publica cada proyecto. No hemos instalado los 14 en todas las laptops, y el Wi-Fi o los gráficos de un modelo en particular te pueden sorprender. Por eso casi todos empiezan con una USB, que no toca tu disco.

## Agregar un trabajo

Cada trabajo es un archivo JSON pequeño en [`jobs/`](jobs). [CONTRIBUTING.md](CONTRIBUTING.md) explica los campos. Puedes escribir en español.

Hecho con ayuda de IA (Claude). Licencia MIT.
