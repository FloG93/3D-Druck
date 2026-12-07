# Wie ein Mehrfarbsystem (AMS) arbeitet

Eine isometrische Explosionsfigur zum Ansehen, kein Werkzeug: ein automatisches
Mehrfarbsystem mit vier Spulen nach dem Vorbild des klassischen **AMS von Bambu Lab**,
daneben ein Ausschnitt der Druckerrückwand mit **Puffer** und **Werkzeugkopf**.
170 Teile. Die Zeichnung ist eigen, nach der veröffentlichten Beschreibung; Logos
oder Grafiken des Herstellers sind nicht verwendet.

Im Ruhezustand wechselt die Figur reihum die Farbe, so wie das AMS es tut, in acht
Schritten:

1. **Schneiden** – das Messer im Kopf trennt das Filament über dem Extruder.
2. **Zurückziehen** – der Verteiler zieht es durch den Schlauch zurück, die
   Vorschubeinheit dreht die Spule und wickelt es auf.
3. **Verteiler frei** – der Sensor im Verteiler meldet den Weg leer.
4. **Einschieben** – die Vorschubeinheit der neuen Spule schiebt bis zum Verteiler.
5. **Fördern** – der Motor des Verteilers schiebt das Filament bis in den Kopf;
   der Wegzähler zählt die Millimeter.
6. **Erkannt** – der Filamentsensor im Kopf meldet die Ankunft.
7. **Spülen** – die Düse spült die alte Farbe heraus.
8. **Drucken** – der Puffer-Schieber atmet; aus seiner Stellung regelt das AMS
   das Tempo (Förderhilfe).

Der PTFE-Schlauch färbt sich so weit, wie das Filament gerade darin steckt, die
Spulen drehen sich beim Auf- und Abwickeln, Messerhebel und Puffer-Schieber
bewegen sich. Ein Klick auf eine Spule (oder die Tasten 1 bis 4) wählt die Farbe
für den nächsten Wechsel.

Die Anzeige rechnet aus demselben Modell, das die Teile bewegt: aktiver Platz,
Schritt, **Wegzähler** in mm (die Lage der Filamentspitze entlang des gezeichneten
Schlauchs, 992 mm) und der **Rest** auf der Spule. Den Rest liest das AMS vom
RFID-Etikett und schätzt ihn danach aus der Länge je Umdrehung, L = π · d; jede
Wicklung ist auf ihren Rest gezeichnet (Kern 84 mm, voll 180 mm Durchmesser).

Links über der Zeichnung steht **„Zerlegen und zusammenbauen"**: elf Baugruppen
fahren auseinander und setzen sich von innen nach außen wieder zusammen, jede
mit Nummer, Name und Erklärsatz. Der Wegzähler ist zu klein, um allein zu fahren;
er fährt mit dem Verteiler, behält aber seine Nummer 07 – daher zwölf Einträge.
Hell/Dunkel und Kontrast gelten wie auf allen Seiten (`3d-druck.theme`,
`3d-druck.kontrast`).

## Neu erzeugen

    node Anatomie-AMS/tests/tools/build-ams.mjs            # schreibt Anatomie-AMS/index.html
    node Anatomie-AMS/tests/tools/build-ams.mjs --audit    # prüft die Geometrie in Ruhe
    node Anatomie-AMS/tests/tools/build-ams.mjs --apart    # prüft den zerlegten Zustand
    node Anatomie-AMS/tests/tools/build-ams.mjs --wege     # Fluchtwege auf dem Bildschirm
    node Anatomie-AMS/tests/tools/build-ams.mjs --names    # was in welcher Baugruppe steckt

Dazu, wie bei allen Figuren:

    CHROME_PATH=/opt/pw-browsers/chromium node .claude/skills/anatomy/scripts/lines.mjs Anatomie-AMS/index.html
    node .claude/skills/explosionsfigur/pruefe-figur.mjs http://127.0.0.1:8311/Anatomie-AMS/

Gezeichnet wird mit dem Agent Skill `anatomy`, das Gerüst kommt aus
`.claude/skills/explosionsfigur/figur-kit.mjs`.

## Was die Figur nicht zeigt

- **Maße teils angenommen.** Gehäuse 366 × 284 mm wie in der Drucker-Figur, Spulen
  1 kg mit 200 mm Flansch. Lage und Form von Vorschubeinheiten, Verteiler, Puffer,
  RFID-Platinen und Trockenmittelfächern folgen der Beschreibung im Bambu-Lab-Wiki,
  nicht einer Vermessung.
- **Der Drucker** ist nur als Rückwand, Schiene und Kopf angedeutet; der Puffer sitzt
  dort an der Rückwand. Das Kabel zwischen AMS und Drucker ist nicht gezeichnet, die
  Abfallrutsche für das Spülgut auch nicht.
- **Tempo.** Das Filament läuft in der Figur mit 320 mm/s, schneller als in echt.
  Echte Wechsel dauern länger und spülen je nach Farbe unterschiedlich viel; diese
  Zahlen zeigt die Anzeige deshalb nicht.
- **Nicht gezeigt:** mehrere AMS an einem Verteiler-Hub (bis 16 Farben), AMS lite,
  AMS 2 Pro mit Heizung, AMS HT. TPU und Pappspulen eignen sich für das AMS nicht.

Quellen: [Bambu Lab Wiki, AMS function introduction](https://wiki.bambulab.com/en/ams/manual/ams-function-introduction),
[Bambu Lab Blog, AMS explained in detail](https://blog.bambulab.com/ams).
