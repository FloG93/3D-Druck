# Wie ein XY-Drucker arbeitet

Eine isometrische Schnittzeichnung zum Ansehen, kein Werkzeug: ein geschlossener
**CoreXY**-Drucker mit abgenommener Fronttür, rechter Seitenwand und Glasdeckel,
daneben ein **Mehrfarbsystem** mit vier Spulen. 237 Teile.

Der Antrieb ist nicht gemalt, sondern gerechnet. Beide Schrittmotoren stehen fest
am Rahmen; zwei Zahnriemen laufen über je vier Rollen, die sie sichtbar
umschlingen. Bewegt man den Werkzeugkopf mit dem Zeiger, rechnet die Seite die
CoreXY-Gleichung

    A = X + Y        B = X − Y

und zeigt beide Riemenwege in Millimetern an; die Motorscheiben drehen sich um
genau diesen Betrag. Drehen beide Motoren gleich, fährt der Kopf in X; drehen sie
gegenläufig, in Y. Im Leerlauf fährt die Düse die hell gezeichnete Bahn der
laufenden Schicht ab – dieselbe Linie, die auf dem Werkstück liegt.

Unter der Zeichnung stehen elf Einträge. Wer einen anfährt, sieht nur noch dessen
Teile; der Rest tritt zurück, und darunter steht in einem Satz, was die Baugruppe
tut. Die gewählte Baugruppe steht dabei in Orange, der Rest tritt zurück.
Hell und Dunkel folgen der Übersichtsseite; Thema und Kontrast lassen sich auch
mitten im Lauf umstellen, ohne dass die Teile zurückspringen. Alle Beschriftungen
halten in beiden Modi mindestens 4,5:1 – nachgemessen, nicht geschätzt.

Links über der Zeichnung steht **„Zerlegen und zusammenbauen"**. Die Maschine
fährt in zehn Baugruppen auseinander – entlang ihrer eigenen Achsen, nicht
strahlenförmig –, hält kurz still und setzt sich dann von innen nach außen
wieder zusammen: erst der Rahmen, dann Elektronik, Filter, Z-Achse, Heizbett,
Antrieb, X-Träger, Werkzeugkopf, AMS und zuletzt der Filamentweg. Jede
einfahrende Baugruppe wird unter der Zeichnung benannt und erklärt. Ein zweiter
Druck oder Escape bricht ab und setzt zusammen. Ein Klick auf einen
Legendeneintrag fährt dessen Baugruppe allein heraus und hält sie orange –
zum Betrachten in Ruhe, wenn der Durchlauf zu schnell war.

Im auseinandergefahrenen Zustand tragen die Baugruppen ihre Legendennummer mit
Führungslinie. Die Düse ist mit 24 × 22 Einheiten zu klein, um allein zu stehen,
und sitzt konstruktiv im Werkzeugkopf; sie fährt deshalb mit ihm, behält aber
ihre eigene Nummer 07. Die Reihenfolge steht in `STAGGER`, die Fluchtwege in
`MOVE`, die Federn in `SPRING` – dieselben Zahlen liest der Prüfer, damit Seite
und Prüfung nicht auseinanderlaufen können.

Über der Zeichnung steht ein Kontrastregler. Er spreizt die vier Flächentöne und
die Linien von der ruhigen Voreinstellung des Kits (0 %, Flächen 1,08:1 im
Dunkeln) bis zu einer bewusst harten Endstufe (100 %, 5,59:1 im Dunkeln, 2,81:1
im Hellen). 45 % ist der Start. Die Stufe gilt für beide Modi und steht in
`3d-druck.kontrast` im Browser, also hält jedes Gerät – Schreibtisch, Laptop,
Beamer im hellen Raum – seine eigene Einstellung. Denselben Regler tragen die
Übersicht und die drei Werkzeuge (`shared/js/kontrast.js`); er wirkt dort auf
Text- und Linienfarben, der Wert gilt für alle fünf Seiten.

## Neu erzeugen

Die Seite ist erzeugt, nicht von Hand geschrieben:

    node Anatomie/tests/tools/build-figur.mjs            # schreibt Anatomie/index.html
    node Anatomie/tests/tools/build-figur.mjs --audit    # prüft die Geometrie
    node Anatomie/tests/tools/build-figur.mjs --names    # was in welcher Baugruppe steckt
    node Anatomie/tests/tools/build-figur.mjs --apart    # Geometrie im auseinandergefahrenen Zustand

`--audit` prüft die Ruhelage und ist das Tor; `--apart` prüft zusätzlich die
Geometrie im auseinandergefahrenen Zustand – Teile, die ineinanderstehen, und
Leitungsenden, die ins Leere greifen. Beide zusammen laufen in gut einer Minute.
Die Ruhelage löst `--audit` wie zuvor. Die Zeichenreihenfolge **während** der
Bewegung löst nicht der Prüfer, sondern die Seite selbst: ein fester Schlüssel
je Teil kann eine Maschine, deren Baugruppen quer durcheinanderfahren, nicht
ordnen – der Löser meldete 3563 Paare als „unorderable" und verdarb dabei die
Ruhelage. Die Seite sortiert deshalb in jedem Bild nach der echten Tiefe
(`KEYS` + `LIFT` × Anteil).

Das Skript zeichnet mit dem Agent Skill `anatomy` unter `.claude/skills/anatomy/`.
Die Prüfung misst an der echten Geometrie, ob sich Teile durchdringen, ob jede
Leitung auf einer Halterung endet, ob etwas in der Luft hängt und ob überall das
nähere Teil vorn liegt – sie muss `audit passed` melden. Dass keine Linie im
Nichts endet, prüft zusätzlich

    node .claude/skills/anatomy/scripts/lines.mjs Anatomie/index.html

## Was die Figur nicht zeigt

Die Druckplatte steht still; die Z-Achse ist als Aufbau gezeichnet, nicht
bewegt. Jede angezeigte Zahl ist live gerechnet, es wird also nichts behauptet,
was nicht stimmt. Die Riemenführung ist ein korrekter CoreXY, kein nachgebauter
P1S – Rollenlagen weichen im Detail ab. Das Mehrfarbsystem steht **neben** dem
Drucker statt darauf: auf dem Deckel würde es genau den Antrieb verdecken, um den
es geht.

## Eine Ebene tiefer: das Hotend (`Hotend/`)

Unter der Druckerfigur verweist ein Link auf **Abb. 2**, das Hotend allein
(`Anatomie/Hotend/`, auf der Übersicht der Knopf „Hotend" in derselben
Kachel). Gebaut ist ein verbreitetes Ganzmetall-Hotend nach dem V6-Prinzip,
nicht der Kopf aus Abb. 1 nachgemessen: Kühlkörper mit elf Rippen und
Rillenhalterung, Heatbreak mit dünnem Hals, Aluminium-Heizblock mit
Heizpatrone und Thermistor, Messingdüse M6 mit 0,4 mm, Spannzange mit
PTFE-Schlauch, ein 30-mm-Lüfter hinter dem Kühlkörper und die abgenommene
Silikonsocke. 98 Teile, elf Baugruppen, zwölf Legendeneinträge.

Damit sich die Teile auf einen Blick unterscheiden, hat jedes ein eigenes
Merkmal: der Lüfter zeigt seine sieben Flügel, die sich im Ruhezustand drehen,
dazu Nabe, Schrauben und Kabel; der PTFE-Schlauch ist durchscheinend, man sieht
das Filament darin; die Heizpatrone ist dick, dunkler (Stahl) und hat zwei
umflochtene Litzen; der Thermistor ist dünn, hat ein dünnes Kabelpaar und einen
Stecker mit Rastnase; die Socke ist dunkles Silikon (im dunklen Modus hellgrau,
sonst verschwände sie auf dem Hintergrund).

Die Anzeige rechnet aus einem einzigen Wert, dem Vorschub des Filaments, den
der Zeiger einstellt (oben schneller, Pfeiltasten in 0,5-mm/s-Schritten):

    Q = π · (1,75 mm / 2)² · v          Volumenstrom, was oben hineingeht, kommt unten heraus
    Bahn = Q / (0,45 mm · 0,2 mm)       wie schnell der Kopf dabei drucken kann
    Schmelzen ≈ 0,44 J/mm³ · Q          PLA von 20 auf 210 °C

Bei 3 mm/s sind das 7,2 mm³/s, 80 mm/s Druckgeschwindigkeit und rund 3 W. Die
Ringe auf dem Filament laufen in echter Geschwindigkeit nach unten. Über
11 mm³/s meldet die Anzeige „zu schnell".

Beim Zerlegen kommt zuerst das Filament heraus, zuletzt schraubt sich der
Heatbreak aus dem Kühlkörper; der Kühlkörper bleibt stehen, an ihm hält der
Druckkopf das Hotend. Teile, von denen in Ruhe nur ein Stück zu sehen ist –
Filament, Schlauch, Spannzange, Heatbreak, Patrone, Thermistor, Düsengewinde
und die Schmelze –, werden beim Herausfahren in ganzer Länge sichtbar: ein
Clip um jedes Teil öffnet sich entlang seiner Achse, während es seine
Baugruppe verlässt. So steht im zerlegten Zustand das ganze Filament neben dem
Hotend, unten seine Schmelzzone mit dem 0,4-mm-Strang.

Maßeinheit ist hier **0,1 mm** je Welteinheit, nicht 1 mm wie beim Drucker:
das Zeichenwerkzeug ist auf etwa einen Bildpunkt je Einheit abgestimmt, und ein
9 cm hohes Hotend in Millimetern hätte jede Fase und jeden Punkt zehnfach zu
grob gezeichnet.

    node Anatomie/tests/tools/build-hotend.mjs            # schreibt Anatomie/Hotend/index.html
    node Anatomie/tests/tools/build-hotend.mjs --audit    # Geometrie in Ruhe
    node Anatomie/tests/tools/build-hotend.mjs --apart    # Geometrie zerlegt
    node Anatomie/tests/tools/build-hotend.mjs --wege     # Fluchtwege auf dem Bildschirm und Vortrieb
    node Anatomie/tests/tools/build-hotend.mjs --modell   # die Zahlen der Anzeige als Tabelle

### Was die Abb. 2 nicht zeigt (Annahmen)

- **Bauform nach Beschreibung**, nicht nach einer Zeichnung des Herstellers
  nachgemessen. Die Hauptmaße folgen dem verbreiteten V6-Prinzip (Kühlkörper
  22,3 mm, Rille 12 × 6 mm, Block 16 × 21 × 11,5 mm, Düse M6 mit
  Schlüsselweite 7, Heatbreak-Hals 2,8 mm außen); Lage der Bohrungen im Block
  sind vereinfacht.
- **Nicht gezeichnet:** der Extruder, der das Filament schiebt, der Halter am
  Druckkopf und der geschlossene Luftkanal zwischen Lüfter und Kühlkörper.
  Er würde die Flügel verdecken; ein Halter unter der untersten Rippe trägt
  den Lüfter stattdessen.
- Die **Silikonsocke** liegt neben dem Hotend statt über dem Block, sonst wäre
  der Block mit Patrone und Thermistor nicht zu sehen.
- **Angenommen:** 40 W Heizleistung, 210 °C für PLA, 0,44 J/mm³ zum Schmelzen
  und die Grenze von 11 mm³/s. Herstellerangaben dazu streuen stark; die
  Grenze hängt von Temperatur, Material und Düse ab.
- Der Lüfter sitzt **hinter** dem Kühlkörper. Vorn würde er genau Heizblock
  und Heatbreak verdecken, um die es geht. Er steht 10 mm von den Rippen ab,
  damit seine Nabe neben dem Kühlkörper zu sehen ist; die Flügel drehen mit
  einer Umdrehung in 1,5 s, ein echter Lüfter dreht einige hundertmal so schnell.
- Auf Telefonbreite messen Düse und Spannzange zerlegt nur rund 19 px; ab
  Desktopbreite (1250 px) sind alle Teile über 30 px.
- Der Hals des Heatbreaks ist in Ruhe nicht zu sehen: aus 34° von oben
  verdeckt ihn die unterste Rippe. Er erscheint beim Zerlegen oder mit einem
  Klick auf seinen Legendeneintrag.
