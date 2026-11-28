// =============================================================================
// power.js — Inhalte: Energie, Kühlung, Brandschutz, Nachhaltigkeit (Agent C3)
// Format siehe docs/DEV_GUIDE.md §9. Alle Texte zweisprachig (de/en).
// Rechtsstand: EnEfG in der Fassung von 2023 (gültig 2025/2026); eine Novelle
// war 2026 im Gesetzgebungsverfahren -> Texte weisen darauf hin.
// Hinweis: Body-Texte beginnen bewusst in Spalte 0 (Template-Literale), damit
// "- " und "## " am Zeilenanfang stehen.
// =============================================================================

const hotspots = {

  // ---------------------------------------------------------------------------
  // Außengelände (Strom, Rückkühlung, Erneuerbare)
  // ---------------------------------------------------------------------------
  'site.substation': {
    title: { de: `Umspannwerk 110/20 kV`, en: `Substation 110/20 kV` },
    subtitle: {
      de: `Hier kommt der Strom aus dem Hochspannungsnetz an und wird auf 20 kV heruntergespannt.`,
      en: `This is where power arrives from the high-voltage grid and is stepped down to 20 kV.`,
    },
    body: {
      de: `Ein Hyperscale-Campus braucht so viel Strom wie eine Kleinstadt. Deshalb hängt er nicht am normalen Ortsnetz, sondern direkt am **Hochspannungsnetz** mit **110 kV** (Kilovolt). Im **Umspannwerk** setzen große **Leistungstransformatoren** die Spannung auf **20 kV Mittelspannung** herab.

## Warum so hohe Spannung?
Die Leistung ist P = √3 · U · I · cos φ. Bei gleicher Leistung bedeutet hohe Spannung kleinen Strom. Die Leitungsverluste wachsen aber mit I² · R. Beispiel für 20 MW: Bei 110 kV fließen rund 110 A, bei 20 kV schon rund 610 A. Die Verluste wären bei 20 kV also etwa 30-mal so hoch.

## Doppelt angeschlossen
- **Zwei unabhängige 110-kV-Einspeisungen** kommen aus verschiedenen Richtungen des Netzes.
- **Zwei Transformatoren**: Jeder kann allein die volle Last tragen. Netzbetreiber nennen das **(n-1)-Kriterium**: Fällt ein Betriebsmittel aus, läuft alles weiter.
- **Leistungsschalter** schalten sogar Kurzschlussströme ab. **Trennschalter** schaffen eine sichtbare Trennstrecke für Wartungsarbeiten.
- **Schutzrelais** erkennen Fehler in Millisekunden.

In Ballungsräumen wie Frankfurt am Main ist der Netzanschluss heute oft der Engpass: Neue Rechenzentren warten teils mehrere Jahre auf genügend Anschlussleistung.`,
      en: `A hyperscale campus needs as much power as a small town. That is why it is not connected to the local distribution network but directly to the **high-voltage grid** at **110 kV** (kilovolts). In the **substation**, large **power transformers** step the voltage down to **20 kV medium voltage**.

## Why such a high voltage?
Power is P = √3 · U · I · cos φ. For the same power, a high voltage means a small current. But line losses grow with I² · R. Example for 20 MW: at 110 kV about 110 A flow, at 20 kV already about 610 A. So the losses at 20 kV would be roughly 30 times higher.

## Connected twice
- **Two independent 110 kV feeds** come from different directions of the grid.
- **Two transformers**: each one alone can carry the full load. Grid operators call this the **N-1 criterion**: if one component fails, everything keeps running.
- **Circuit breakers** can even interrupt short-circuit currents. **Disconnectors** create a visible isolating gap for maintenance work.
- **Protection relays** detect faults within milliseconds.

In metropolitan areas such as Frankfurt am Main, the grid connection is often the bottleneck today: new data centers sometimes wait several years for enough connection capacity.`,
    },
    facts: {
      de: [[`Eingangsspannung`, `110 kV (Hochspannung)`], [`Ausgangsspannung`, `20 kV (Mittelspannung)`], [`Einspeisungen`, `2, unabhängig voneinander`], [`Transformatoren`, `2, jeder für die volle Last ausgelegt`], [`Sicherheitsprinzip`, `(n-1)-Kriterium`]],
      en: [[`Input voltage`, `110 kV (high voltage)`], [`Output voltage`, `20 kV (medium voltage)`], [`Grid feeds`, `2, independent of each other`], [`Transformers`, `2, each rated for the full load`], [`Design principle`, `N-1 criterion`]],
    },
    diagram: 'power2N',
    related: ['el.mv', 'site.transformer', 'el.overview'],
  },

  'site.transformer': {
    title: { de: `Transformator 20/0,4 kV`, en: `Transformer 20/0.4 kV` },
    subtitle: {
      de: `Direkt an der Nordwand wird aus 20.000 Volt die Niederspannung, mit der die Technik arbeitet.`,
      en: `Right at the north wall, 20,000 volts become the low voltage that the equipment works with.`,
    },
    body: {
      de: `Vor der Nordwand stehen die **Transformatoren** (kurz Trafos). Jeder Elektroraum wird von seinem eigenen Trafo versorgt. Er wandelt **20 kV** in **400 V** um. Das ist die Spannung zwischen zwei Außenleitern im **Drehstromnetz**. Zwischen Außenleiter und Neutralleiter liegen 230 V.

## Hohe Ströme, kurze Wege
Trafos dieser Bauart haben typisch **2,5 bis 3,15 MVA** Bemessungsleistung. Rechne selbst: I = S / (√3 · U) = 3.150.000 VA / (1,732 · 400 V) ≈ **4.550 A**. Solche Ströme brauchen dicke Kupferschienen. Darum steht der Trafo direkt an der Wand des Elektroraums. Kurze Wege bedeuten wenig Spannungsfall und wenig Verluste.

## Was du siehst
- **Öltrafo**: Öl oder ein biologisch abbaubarer Ester isoliert und kühlt die Wicklungen. Die Rippen geben die Wärme an die Luft ab.
- **Ölauffangwanne**: Läuft Öl aus, darf es nicht ins Grundwasser gelangen.
- **Brummen mit 100 Hz**: Das Eisen ändert in jeder Halbwelle minimal seine Länge (Magnetostriktion). So entsteht die doppelte Netzfrequenz.
- **Wirkungsgrad rund 99 %**: Trotzdem entstehen bei Volllast etwa 20–30 kW Verlustwärme.
- **Schaltgruppe Dyn5**: Oberspannung im Dreieck, Unterspannung im Stern. Der Sternpunkt liefert den Neutralleiter.`,
      en: `The **transformers** stand in front of the north wall. Each electrical room is fed by its own transformer. It converts **20 kV** into **400 V** – the voltage between two line conductors in the **three-phase system**. Between a line conductor and the neutral conductor you get 230 V.

## High currents, short distances
Transformers of this type are typically rated at **2.5 to 3.15 MVA**. Do the maths yourself: I = S / (√3 · U) = 3,150,000 VA / (1.732 · 400 V) ≈ **4,550 A**. Currents like that need thick copper bars. That is why the transformer stands right at the wall of the electrical room. Short distances mean little voltage drop and low losses.

## What you see
- **Oil-filled transformer**: oil or a biodegradable ester insulates and cools the windings. The fins release the heat to the air.
- **Oil catch pit**: if oil leaks, it must not reach the groundwater.
- **100 Hz hum**: the iron core changes its length very slightly in every half-wave (magnetostriction). This creates twice the mains frequency.
- **Efficiency around 99%**: still, about 20–30 kW of heat losses occur at full load.
- **Vector group Dyn5**: delta on the high-voltage side, star on the low-voltage side. The star point provides the neutral conductor.`,
    },
    facts: {
      de: [[`Übersetzung`, `20 kV → 400/230 V`], [`Bemessungsleistung`, `typisch 2,5–3,15 MVA`], [`Strom bei 3,15 MVA`, `≈ 4.550 A (Unterspannungsseite)`], [`Kühlung`, `Öl oder Ester, natürliche Luftkühlung (ONAN)`], [`Schutz`, `Ölauffangwanne, Schutzrelais`]],
      en: [[`Ratio`, `20 kV → 400/230 V`], [`Rated power`, `typically 2.5–3.15 MVA`], [`Current at 3.15 MVA`, `≈ 4,550 A (low-voltage side)`], [`Cooling`, `oil or ester, natural air cooling (ONAN)`], [`Protection`, `oil catch pit, protection relays`]],
    },
    diagram: 'power2N',
    related: ['site.substation', 'el.mv', 'el.nshv'],
  },

  'site.generator': {
    title: { de: `Netzersatzanlage (Dieselaggregat)`, en: `Standby generator (diesel genset)` },
    subtitle: {
      de: `Fällt das Stromnetz aus, übernehmen nach wenigen Sekunden diese Motoren mit je rund 3 MW.`,
      en: `If the grid fails, these engines with about 3 MW each take over within seconds.`,
    },
    body: {
      de: `Im Nordhof stehen **acht Container** mit je einem **Dieselaggregat** von rund **3 MW**. Fachleute sagen **Netzersatzanlage** (NEA). Ein Aggregat besteht aus einem großen Dieselmotor (16 bis 20 Zylinder) und einem **Synchrongenerator**. Er erzeugt 400 V Drehstrom mit 50 Hz. Mit 2 Polpaaren dreht er mit n = 60 · f / p = 60 · 50 / 2 = **1.500 Umdrehungen pro Minute**.

## So schnell geht der Start
- Das Kühlwasser des Motors wird ständig auf etwa 40 °C vorgewärmt. So springt er sofort an.
- Nach **10 bis 15 Sekunden** liefert er stabile Spannung und Frequenz.
- Bis dahin überbrücken die **USV-Batterien**. Die Server merken nichts.

## Redundanz
Viele Anlagen planen **N+1** Aggregate, also eines mehr als nötig. Hier ist auch der Notstrom **2N** aufgebaut: Jeder Elektroraum hat **zwei eigene Aggregate**, Pfad A und Pfad B sind komplett getrennt.

## Betrieb und Umwelt
- **Monatlicher Probelauf** unter Last: Nur getestete Technik ist verlässlich.
- **HVO** (hydriertes Pflanzenöl aus Rest- und Abfallstoffen) kann Diesel ersetzen und senkt die CO₂-Bilanz deutlich.
- Zusammen haben die Motoren eine riesige Feuerungsleistung. Der Betrieb braucht deshalb eine Genehmigung nach dem **Bundes-Immissionsschutzgesetz** – mit Auflagen für Abgas und Lärm.`,
      en: `The north yard holds **eight containers**, each with a **diesel generator set** of about **3 MW**. In German this is called a Netzersatzanlage (NEA). A genset consists of a large diesel engine (16 to 20 cylinders) and a **synchronous generator**. It produces 400 V three-phase power at 50 Hz. With 2 pole pairs it turns at n = 60 · f / p = 60 · 50 / 2 = **1,500 revolutions per minute**.

## That is how fast it starts
- The engine coolant is constantly preheated to about 40 °C. So the engine starts immediately.
- After **10 to 15 seconds** it delivers stable voltage and frequency.
- Until then, the **UPS batteries** bridge the gap. The servers notice nothing.

## Redundancy
Many sites plan **N+1** gensets, one more than needed. Here, emergency power is built **2N** as well: each electrical room has **two gensets of its own**, and path A and path B are completely separate.

## Operation and environment
- **Monthly test run** under load: only tested equipment is reliable.
- **HVO** (hydrotreated vegetable oil made from residues and waste) can replace diesel and greatly reduces the carbon footprint.
- Together, the engines have a huge combustion capacity. Operating them therefore requires a permit under the German **Federal Immission Control Act** (BImSchG) – with conditions for exhaust gas and noise.`,
    },
    facts: {
      de: [[`Anzahl`, `8 Container, 2 je Elektroraum`], [`Leistung`, `≈ 3 MW je Aggregat`], [`Startzeit`, `10–15 s bis zur Lastübernahme`], [`Drehzahl`, `1.500 min⁻¹ bei 50 Hz`], [`Kraftstoff`, `Diesel oder HVO (EN 15940)`], [`Test`, `monatlicher Probelauf unter Last`]],
      en: [[`Number`, `8 containers, 2 per electrical room`], [`Output`, `≈ 3 MW per genset`], [`Start time`, `10–15 s until load transfer`], [`Speed`, `1,500 rpm at 50 Hz`], [`Fuel`, `diesel or HVO (EN 15940)`], [`Test`, `monthly test run under load`]],
    },
    diagram: 'powerFailure',
    related: ['site.fuel', 'el.ats', 'el.ups', 'el.battery'],
  },

  'site.fuel': {
    title: { de: `Kraftstofftank`, en: `Fuel tank` },
    subtitle: {
      de: `Genug Kraftstoff für mindestens 48 Stunden Volllast – ohne eine einzige Lieferung.`,
      en: `Enough fuel for at least 48 hours at full load – without a single delivery.`,
    },
    body: {
      de: `Ein Aggregat ist nur so gut wie sein Kraftstoffvorrat. Der Campus lagert genug für **mindestens 48 Stunden** Volllastbetrieb. Rechne nach: Ein 3-MW-Aggregat verbraucht bei Volllast etwa **750 Liter pro Stunde**. In 48 Stunden sind das rund **36.000 Liter – pro Aggregat**.

## Sicher lagern
- **Doppelwandige Tanks**: Ein **Leckanzeiger** überwacht den Raum zwischen Innen- und Außenwand. Ein Leck wird gemeldet, bevor Kraftstoff austritt.
- Diesel ist **wassergefährdend (WGK 2)**. Deshalb gelten strenge Regeln (AwSV) für Tanks, Rohrleitungen und den **Abfüllplatz** der Tanklaster.
- **Überfüllsicherung**: Ein Grenzwertgeber stoppt das Befüllen rechtzeitig.

## Kraftstoff altert
Im Tank sammelt sich Kondenswasser. Darin wachsen Mikroorganismen („Dieselpest“). Sie verstopfen Filter – im Ernstfall fatal. Darum wird der Kraftstoff regelmäßig untersucht und durch Filter umgewälzt (**Fuel Polishing**). **HVO** ist paraffinisch, enthält keinen Biodiesel und bleibt dadurch lange lagerstabil.

## Nachschub organisieren
Bei einem großflächigen Stromausfall sind auch Tankstellen und Straßen betroffen. Betreiber schließen deshalb **Lieferverträge mit Vorrang** bei mehreren Lieferanten ab. Ein Notfallplan regelt, wer wann nachtankt.`,
      en: `A generator is only as good as its fuel supply. The campus stores enough for **at least 48 hours** at full load. Check it: a 3 MW genset burns about **750 litres per hour** at full load. In 48 hours that is roughly **36,000 litres – per genset**.

## Safe storage
- **Double-walled tanks**: a **leak detector** monitors the space between the inner and outer wall. A leak is reported before any fuel escapes.
- Diesel is **hazardous to water** (German water hazard class WGK 2). Strict rules (AwSV) therefore apply to tanks, pipes and the **filling area** for tanker trucks.
- **Overfill protection**: a level sensor stops filling in time.

## Fuel ages
Condensation water collects in the tank. Microorganisms grow in it ("diesel bug"). They clog filters – fatal in an emergency. That is why the fuel is tested regularly and circulated through filters (**fuel polishing**). **HVO** is paraffinic, contains no biodiesel and therefore stays stable in storage for a long time.

## Organising resupply
In a large-scale blackout, filling stations and roads are affected too. Operators therefore sign **priority supply contracts** with several suppliers. An emergency plan defines who refuels when.`,
    },
    facts: {
      de: [[`Autonomie`, `≥ 48 h bei Volllast (oft Ziel 72 h)`], [`Verbrauch`, `≈ 750 l/h je 3-MW-Aggregat (Volllast)`], [`Bauart`, `doppelwandig mit Leckanzeiger`], [`Wassergefährdung`, `Diesel: WGK 2`], [`Pflege`, `Analysen, Umwälzfiltration`]],
      en: [[`Autonomy`, `≥ 48 h at full load (often 72 h target)`], [`Consumption`, `≈ 750 l/h per 3 MW genset (full load)`], [`Design`, `double-walled with leak detector`], [`Water hazard`, `diesel: WGK 2`], [`Maintenance`, `fuel analyses, polishing`]],
    },
    diagram: 'powerFailure',
    related: ['site.generator', 'el.ats'],
  },

  'site.dryCooler': {
    title: { de: `Rückkühler (Trockenkühler)`, en: `Dry cooler` },
    subtitle: {
      de: `Hier verlässt die Wärme der Server das Gebäude – sie geht an die Außenluft.`,
      en: `This is where the heat of the servers leaves the building – it is released to the outside air.`,
    },
    body: {
      de: `Im Kühlhof östlich des Gebäudes stehen **12 Rückkühler**. Sie sind das Ende der Wärmekette: Chip → Luft oder Flüssigkeit → Wasser → **Außenluft**. In den Rohren fließt ein **Wasser-Glykol-Gemisch** (im Modell grün). Das Glykol schützt im Winter vor Frost, bis etwa −20 °C.

## So funktioniert ein Rückkühler
Das warme Glykol strömt durch ein großes **Lamellenregister** – wie ein riesiger Autokühler. **EC-Ventilatoren** saugen Außenluft hindurch. Die Luft nimmt die Wärme auf. Das klappt nur, wenn die Luft kälter ist als die Flüssigkeit. Kühles Wetter ist deshalb ideal: Dann reicht der Rückkühler allein, und die Kältemaschinen bleiben aus (**freie Kühlung**).

## Adiabatische Unterstützung
An heißen Tagen verdunstet Wasser vor dem Register (**adiabatische Kühlung**). Verdunstung entzieht der Luft Wärme: Aus 32 °C warmer, trockener Luft werden so etwa 23–24 °C. Der Nachteil: Das kostet **Wasser**. Die Kennzahl dafür ist die **WUE** (Liter Wasser pro kWh IT-Energie).

## Redundanz und Lärm
Es gibt mindestens einen Rückkühler mehr als nötig (**N+1**). Nachts drehen die Ventilatoren langsamer, denn dann gelten strengere Lärmgrenzwerte (TA Lärm).`,
      en: `The cooling yard east of the building holds **12 dry coolers**. They are the end of the heat chain: chip → air or liquid → water → **outside air**. The pipes carry a **water-glycol mixture** (green in the model). The glycol protects against frost in winter, down to about −20 °C.

## How a dry cooler works
The warm glycol flows through a large **finned coil** – like a giant car radiator. **EC fans** draw outside air through it. The air absorbs the heat. This only works if the air is colder than the liquid. Cool weather is therefore ideal: the dry cooler alone is enough and the chillers stay off (**free cooling**).

## Adiabatic support
On hot days, water evaporates in front of the coil (**adiabatic cooling**). Evaporation takes heat from the air: warm, dry air at 32 °C is cooled to about 23–24 °C. The downside: it costs **water**. The key figure for this is **WUE** (litres of water per kWh of IT energy).

## Redundancy and noise
There is at least one dry cooler more than needed (**N+1**). At night the fans turn more slowly, because stricter noise limits apply then (German TA Lärm).`,
    },
    facts: {
      de: [[`Anzahl`, `12 Rückkühler (N+1)`], [`Medium`, `Wasser-Glykol, Frostschutz bis ≈ −20 °C`], [`Ventilatoren`, `EC, drehzahlgeregelt`], [`Adiabatik`, `nur an heißen Tagen (Wasserverbrauch)`], [`Kennzahl`, `WUE in l/kWh`]],
      en: [[`Number`, `12 dry coolers (N+1)`], [`Medium`, `water-glycol, frost protection to ≈ −20 °C`], [`Fans`, `EC, speed-controlled`], [`Adiabatic mode`, `only on hot days (water use)`], [`Key figure`, `WUE in l/kWh`]],
    },
    diagram: 'coolingLoop',
    related: ['cool.freeCooling', 'cool.chiller', 'cool.water', 'cool.overview'],
  },

  'site.renewables': {
    title: { de: `Erneuerbare Energie`, en: `Renewable energy` },
    subtitle: {
      de: `Nach dem Energieeffizienzgesetz soll ein Rechenzentrum seinen Strom bilanziell vollständig aus erneuerbaren Quellen beziehen.`,
      en: `Under the German Energy Efficiency Act, a data center is to cover its electricity entirely from renewable sources on an annual balance.`,
    },
    body: {
      de: `Windräder und Solarmodule wie diese liefern Ökostrom – vor Ort aber nur einen kleinen Teil. Rechne nach: 1 MWp Photovoltaik erzeugt in Deutschland etwa 950 MWh pro Jahr. Ein Rechenzentrum mit 12 MW Dauerlast braucht rund 105.000 MWh. Ein solches Solardach deckt also weniger als 1 %.

## Woher kommt der Rest?
- **PPA** (Power Purchase Agreement): ein langfristiger Liefervertrag, oft über 10–15 Jahre, direkt mit einem Wind- oder Solarpark. So finanziert der Betreiber neue Anlagen mit.
- **Herkunftsnachweise**: Zertifikate, die belegen, dass eine Megawattstunde aus erneuerbaren Quellen stammt. In Deutschland führt das Umweltbundesamt das Register.

## Was das Gesetz verlangt
Nach dem **Energieeffizienzgesetz (EnEfG)** decken Rechenzentren ihren Strombedarf bilanziell zu **50 %** (seit 2024) und zu **100 %** (ab 2027) aus erneuerbaren Energien. Eine Gesetzesänderung wird 2026 beraten. Der Regierungsentwurf sieht vor, die 100-%-Stufe auf 2030 zu verschieben. Prüfe den aktuellen Stand.

## Die nächste Stufe
„Bilanziell“ heißt: Über das Jahr gerechnet passt die Menge. Nachts scheint aber keine Sonne, und Wind weht nicht immer. Fortschrittliche Betreiber streben deshalb einen **stündlichen Ausgleich** an (24/7) – mit Speichern und flexiblen Lasten.`,
      en: `Wind turbines and solar panels like these supply green power – but on site only a small share. Do the maths: 1 MWp of photovoltaics produces about 950 MWh per year in Germany. A data center with a constant load of 12 MW needs about 105,000 MWh. Such a solar roof covers less than 1%.

## Where does the rest come from?
- **PPA** (power purchase agreement): a long-term supply contract, often for 10–15 years, directly with a wind or solar farm. This way the operator helps to finance new plants.
- **Guarantees of origin**: certificates proving that a megawatt-hour comes from renewable sources. In Germany, the Federal Environment Agency (UBA) keeps the register.

## What the law requires
Under the **Energy Efficiency Act (EnEfG)**, data centers must cover their electricity demand on an annual balance with **50%** (since 2024) and **100%** (from 2027) renewable energy. An amendment is being debated in 2026. The government draft would postpone the 100% step to 2030. Check the current status.

## The next level
"On balance" means: the amount matches over the year. But the sun does not shine at night, and the wind does not always blow. Advanced operators therefore aim for **hourly matching** (24/7) – with storage and flexible loads.`,
    },
    facts: {
      de: [[`EnEfG-Vorgabe`, `bilanziell 50 % erneuerbar seit 2024, 100 % ab 2027`], [`PV-Ertrag in Deutschland`, `≈ 950 kWh pro kWp und Jahr`], [`PPA-Laufzeit`, `typisch 10–15 Jahre`], [`Nachweis`, `Herkunftsnachweise (Register beim UBA)`]],
      en: [[`EnEfG requirement`, `on balance 50% renewable since 2024, 100% from 2027`], [`PV yield in Germany`, `≈ 950 kWh per kWp per year`], [`PPA term`, `typically 10–15 years`], [`Proof`, `guarantees of origin (register at UBA)`]],
    },
    related: ['site.substation', 'cool.heatReuse', 'el.pdu'],
  },

  // ---------------------------------------------------------------------------
  // Elektrotechnik (Mittelspannung, NSHV, USV, Batterien, Verteilung)
  // ---------------------------------------------------------------------------
  'el.overview': {
    title: { de: `Elektroraum A1 – Überblick`, en: `Electrical room A1 – overview` },
    subtitle: {
      de: `Hier wird aus Netzstrom gesicherter Strom für Pfad A der Halle 1.`,
      en: `This is where grid power becomes secured power for path A of Hall 1.`,
    },
    body: {
      de: `Du stehst im **Elektroraum A1**. Er versorgt den **Pfad A** (orange) der Datenhalle 1. Nebenan liegt Elektroraum B1 für **Pfad B** (violett). Die Kette ist immer gleich: **Trafo → Niederspannungs-Hauptverteilung (NSHV) → USV mit Batterien → Ausgangsverteilung → Stromschiene in der Halle → Rack-PDU → Server-Netzteil**.

## Redundanz in drei Stufen
- **N**: genau so viel Technik, wie die Last braucht. Fällt ein Teil aus, fällt die Versorgung aus.
- **N+1**: ein Reserveteil mehr, z. B. 5 USV-Module, obwohl 4 reichen.
- **2N**: alles doppelt und **komplett getrennt**. Jeder Pfad kann die volle Last allein tragen. So ist es hier: A und B haben eigene Trafos, Aggregate, USV-Anlagen und Stromschienen.

Das Ziel: kein **Single Point of Failure** (SPOF), also kein einzelnes Teil, dessen Ausfall alles stoppt. Bei 2N kannst du einen ganzen Pfad warten, während der andere weiterläuft.

## Normen und Klassen
Die europäische Normenreihe **EN 50600** teilt die Infrastruktur in **Verfügbarkeitsklassen 1 bis 4** ein. Klasse 4 bedeutet: fehlertolerant, mit mehreren aktiven Pfaden. Das **Uptime Institute** zertifiziert ähnlich mit **Tier I bis IV**. Beide Systeme ähneln sich, sind aber nicht 1:1 gleich.`,
      en: `You are standing in **electrical room A1**. It supplies **path A** (orange) of data hall 1. Next door is electrical room B1 for **path B** (violet). The chain is always the same: **transformer → main low-voltage switchboard (NSHV) → UPS with batteries → output distribution → busway in the hall → rack PDU → server power supply**.

## Redundancy in three levels
- **N**: exactly as much equipment as the load needs. If one part fails, the supply fails.
- **N+1**: one spare unit more, e.g. 5 UPS modules although 4 would be enough.
- **2N**: everything twice and **completely separate**. Each path can carry the full load on its own. That is the case here: A and B have their own transformers, gensets, UPS systems and busways.

The goal: no **single point of failure** (SPOF), i.e. no single part whose failure stops everything. With 2N you can maintain an entire path while the other one keeps running.

## Standards and classes
The European standard series **EN 50600** divides the infrastructure into **availability classes 1 to 4**. Class 4 means fault-tolerant, with several active paths. The **Uptime Institute** certifies in a similar way with **Tier I to IV**. Both systems are similar, but they do not match one to one.`,
    },
    facts: {
      de: [[`Versorgt`, `Halle 1, Pfad A (orange)`], [`Architektur`, `2N – Pfade A und B vollständig getrennt`], [`Spannung`, `400/230 V Drehstrom, TN-S`], [`Norm`, `EN 50600 (Verfügbarkeitsklassen 1–4)`], [`Vergleich`, `Uptime Institute Tier I–IV`]],
      en: [[`Supplies`, `Hall 1, path A (orange)`], [`Architecture`, `2N – paths A and B fully separate`], [`Voltage`, `400/230 V three-phase, TN-S`], [`Standard`, `EN 50600 (availability classes 1–4)`], [`Comparison`, `Uptime Institute Tier I–IV`]],
    },
    diagram: 'redundancy',
    related: ['el.nshv', 'el.ups', 'el.battery', 'el.pdu', 'el.busCross'],
  },

  'el.mv': {
    title: { de: `Mittelspannungs-Schaltanlage 20 kV`, en: `Medium-voltage switchgear 20 kV` },
    subtitle: {
      de: `Hier kommen die beiden 20-kV-Einspeisungen an und werden auf die Transformatoren verteilt.`,
      en: `This is where both 20 kV feeds arrive and are distributed to the transformers.`,
    },
    body: {
      de: `Im **Mittelspannungsraum** enden die zwei 20-kV-Kabel aus dem Umspannwerk. Die **Schaltanlage** besteht aus vielen **Schaltfeldern** nebeneinander:

- **Einspeisefelder**: je eines für Einspeisung 1 und 2.
- **Kuppelfeld**: Es verbindet die zwei Abschnitte der Sammelschiene. Normalerweise ist es offen: Einspeisung 1 versorgt die A-Trafos, Einspeisung 2 die B-Trafos. Bei Wartung kann eine Einspeisung alles übernehmen.
- **Abgangsfelder** zu den Transformatoren der Elektroräume.
- **Messfeld** mit dem Abrechnungszähler des Netzbetreibers.

## Schutz und Verriegelungen
**Schutzrelais** messen ständig Strom und Spannung. Bei einem Kurzschluss lösen sie den **Leistungsschalter** in Sekundenbruchteilen aus. Mechanische **Verriegelungen** verhindern Fehlbedienungen: Ein Feld lässt sich z. B. nur erden, wenn der Schalter offen ist.

## Sicherheit zuerst
20.000 Volt sind lebensgefährlich. Schon bei zu großer Annäherung kann ein **Lichtbogen** überschlagen. Hier arbeiten nur **Elektrofachkräfte** mit Schaltberechtigung. Sie halten die **fünf Sicherheitsregeln** ein: freischalten, gegen Wiedereinschalten sichern, Spannungsfreiheit feststellen, erden und kurzschließen, benachbarte Teile abdecken.

Neue Anlagen bis 24 kV dürfen in der EU seit 2026 grundsätzlich nicht mehr mit dem Treibhausgas **SF₆** isoliert werden. Man nutzt stattdessen Vakuumschalter und trockene Luft.`,
      en: `The two 20 kV cables from the substation end in the **medium-voltage room**. The **switchgear** consists of many **panels** side by side:

- **Incoming panels**: one each for feed 1 and feed 2.
- **Bus coupler**: it connects the two sections of the busbar. Normally it is open: feed 1 supplies the A transformers, feed 2 the B transformers. During maintenance, one feed can take over everything.
- **Outgoing panels** to the transformers of the electrical rooms.
- **Metering panel** with the grid operator's billing meter.

## Protection and interlocks
**Protection relays** constantly measure current and voltage. In the event of a short circuit, they trip the **circuit breaker** within a fraction of a second. Mechanical **interlocks** prevent operating errors: for example, a panel can only be earthed when the breaker is open.

## Safety first
20,000 volts are lethal. Even if you get too close, an **arc** can flash over. Only **qualified electricians** with switching authorisation work here. They follow the **five safety rules**: disconnect, secure against reconnection, verify absence of voltage, earth and short-circuit, cover adjacent live parts.

Since 2026, new switchgear up to 24 kV in the EU may in principle no longer be insulated with the greenhouse gas **SF₆**. Vacuum breakers and dry air are used instead.`,
    },
    facts: {
      de: [[`Bemessungsspannung`, `20 kV (Betriebsmittel bis 24 kV)`], [`Einspeisungen`, `2 aus dem Umspannwerk`], [`Aufbau`, `Sammelschiene in 2 Abschnitten mit Kupplung`], [`Schutz`, `Schutzrelais, Leistungsschalter, Verriegelungen`], [`Zutritt`, `nur Elektrofachkräfte mit Schaltberechtigung`]],
      en: [[`Rated voltage`, `20 kV (equipment up to 24 kV)`], [`Feeds`, `2 from the substation`], [`Layout`, `busbar in 2 sections with coupler`], [`Protection`, `protection relays, circuit breakers, interlocks`], [`Access`, `qualified electricians with switching authorisation only`]],
    },
    diagram: 'power2N',
    related: ['site.substation', 'site.transformer', 'el.overview', 'el.grounding'],
  },

  'el.nshv': {
    title: { de: `Niederspannungs-Hauptverteilung (NSHV)`, en: `Main low-voltage switchboard (NSHV)` },
    subtitle: {
      de: `Die NSHV verteilt die 400 V vom Trafo – mit Strömen von mehreren tausend Ampere.`,
      en: `The main switchboard distributes the 400 V from the transformer – with currents of several thousand amperes.`,
    },
    body: {
      de: `Die **NSHV** (Niederspannungs-Hauptverteilung) ist das Herz des Elektroraums. Vom Trafo kommt der Strom über eine dicke **Stromschiene** durch die Wand. Hier wird er auf die Verbraucher aufgeteilt: vor allem auf die **USV**, aber auch auf Beleuchtung und Haustechnik.

## Was steckt in den Schränken?
- **Offene Leistungsschalter** (ACB, Air Circuit Breaker) für die Einspeisung: bis 6.300 A. Sie schalten sogar Kurzschlussströme von über 50.000 A sicher ab.
- **Kompaktleistungsschalter** für die Abgänge.
- **Kupferschienen** mit vielen Quadratzentimetern Querschnitt.
- **Messgeräte**: Sie erfassen Spannung, Strom, Leistung, cos φ und Oberschwingungen. Die Daten gehen per Modbus TCP an das Energiemanagement.

## Selektivität
Gibt es einen Kurzschluss in einem Rack, soll nur die Sicherung direkt davor auslösen – nicht der große Schalter in der NSHV. Das nennt man **Selektivität**. Erreicht wird sie durch abgestufte Auslösezeiten und Auslöseströme. Sonst würde ein kleiner Fehler eine ganze Halle abschalten.

## Netzform TN-S
Ab hier sind **Schutzleiter (PE)** und **Neutralleiter (N)** getrennt geführt. Das verhindert Ströme auf dem Schutzleiter und schützt die IT vor Störungen (EMV, elektromagnetische Verträglichkeit).`,
      en: `The **main low-voltage switchboard** (German: NSHV) is the heart of the electrical room. Power arrives from the transformer through the wall via a thick **busbar**. Here it is divided among the consumers: mainly the **UPS**, but also lighting and building services.

## What is inside the cabinets?
- **Air circuit breakers** (ACB) for the incoming feed: up to 6,300 A. They can even interrupt short-circuit currents of more than 50,000 A safely.
- **Moulded-case circuit breakers** for the outgoing feeders.
- **Copper bars** with a cross-section of many square centimetres.
- **Meters**: they record voltage, current, power, cos φ and harmonics. The data goes to the energy management system via Modbus TCP.

## Selectivity
If there is a short circuit in a rack, only the protective device directly upstream should trip – not the big breaker in the switchboard. This is called **selectivity** (discrimination). It is achieved with graded tripping times and tripping currents. Otherwise a small fault would shut down an entire hall.

## TN-S system
From here on, the **protective earth (PE)** and the **neutral conductor (N)** are run separately. This prevents currents on the protective conductor and protects the IT against interference (EMC, electromagnetic compatibility).`,
    },
    facts: {
      de: [[`Spannung`, `400/230 V, 50 Hz`], [`Einspeisung`, `bis 6.300 A (offener Leistungsschalter)`], [`Kurzschlussstrom`, `mehrere 10 kA (bei 3,15 MVA ≈ 75 kA)`], [`Netzform`, `TN-S (PE und N getrennt)`], [`Messung`, `Multifunktionsmessgeräte, Modbus TCP`]],
      en: [[`Voltage`, `400/230 V, 50 Hz`], [`Incoming feed`, `up to 6,300 A (air circuit breaker)`], [`Short-circuit current`, `tens of kA (≈ 75 kA at 3.15 MVA)`], [`Earthing system`, `TN-S (PE and N separate)`], [`Metering`, `multifunction meters, Modbus TCP`]],
    },
    diagram: 'power2N',
    related: ['site.transformer', 'el.ats', 'el.ups', 'el.grounding'],
  },

  'el.ats': {
    title: { de: `Netzumschaltung (ATS)`, en: `Automatic transfer switch (ATS)` },
    subtitle: {
      de: `Die Umschaltung entscheidet in Sekunden, ob das Netz oder die Generatoren den Raum versorgen.`,
      en: `The transfer section decides within seconds whether the grid or the generators supply the room.`,
    },
    body: {
      de: `In diesem Teil der NSHV sitzen zwei große Einspeiseschalter: einer für das **Netz**, einer für die **Generatoren**. Eine Steuerung schaltet automatisch um. Auf Englisch heißt das **ATS** (Automatic Transfer Switch). Eine Verriegelung sorgt dafür, dass nie beide Schalter ungeplant gleichzeitig geschlossen sind.

## Ablauf bei Netzausfall
- **Erkennen**: Relais überwachen Spannung und Frequenz. Kurze Spannungseinbrüche werden 1–3 Sekunden lang toleriert, damit nicht jedes Flackern einen Start auslöst.
- **Starten**: Die Aggregate erhalten den Startbefehl. Nach 10–15 Sekunden sind sie bereit. Zwei Aggregate werden vorher **synchronisiert**: Spannung, Frequenz und Phasenlage müssen übereinstimmen.
- **Umschalten**: Der Netzschalter öffnet, der Generatorschalter schließt.
- **Lastaufschaltung**: Die USV nimmt ihre Last langsam auf (Walk-in). Kühlanlagen starten gestaffelt, damit die Generatoren nicht überlastet werden.

## Rückschaltung
Kehrt das Netz zurück, wartet die Steuerung, bis es einige Minuten stabil ist. Dann schaltet sie zurück. Oft geschieht das **synchronisiert**: Generator und Netz laufen für einen Moment parallel, damit keine Unterbrechung entsteht. Danach laufen die Motoren ohne Last nach, um abzukühlen.

Wichtig: Während jeder Umschaltung überbrückt die **USV**. Die Server merken davon nichts.`,
      en: `This part of the main switchboard contains two large incoming breakers: one for the **grid**, one for the **generators**. A controller switches over automatically. This is called an **ATS** (automatic transfer switch). An interlock ensures that both breakers are never closed at the same time unintentionally.

## Sequence during a grid failure
- **Detect**: relays monitor voltage and frequency. Short voltage dips are tolerated for 1–3 seconds, so that not every flicker triggers a start.
- **Start**: the gensets receive the start command. After 10–15 seconds they are ready. Two gensets are **synchronised** first: voltage, frequency and phase angle must match.
- **Transfer**: the grid breaker opens, the generator breaker closes.
- **Load application**: the UPS takes on its load slowly (walk-in). Cooling equipment starts in stages so that the generators are not overloaded.

## Retransfer
When the grid returns, the controller waits until it has been stable for several minutes. Then it switches back. This is often done **synchronised**: generator and grid run in parallel for a moment so that there is no interruption. Afterwards the engines run without load to cool down.

Important: during every transfer, the **UPS** bridges the gap. The servers notice nothing.`,
    },
    facts: {
      de: [[`Erkennung`, `Unterspannung/Frequenz, 1–3 s Verzögerung`], [`Generatoren bereit`, `nach 10–15 s`], [`Rückschaltung`, `nach einigen Minuten stabiler Netzspannung`], [`Nachlauf`, `≈ 5–10 min ohne Last`], [`Schutz`, `elektrische und mechanische Verriegelung`]],
      en: [[`Detection`, `undervoltage/frequency, 1–3 s delay`], [`Generators ready`, `after 10–15 s`], [`Retransfer`, `after several minutes of stable grid voltage`], [`Cool-down`, `≈ 5–10 min without load`], [`Protection`, `electrical and mechanical interlock`]],
    },
    diagram: 'powerFailure',
    related: ['site.generator', 'el.nshv', 'el.ups', 'el.battery'],
  },

  'el.ups': {
    title: { de: `USV – unterbrechungsfreie Stromversorgung`, en: `UPS – uninterruptible power supply` },
    subtitle: {
      de: `Die Online-USV liefert ständig sauberen Strom und überbrückt jeden Netzausfall ohne Unterbrechung.`,
      en: `The online UPS constantly delivers clean power and bridges every grid failure without interruption.`,
    },
    body: {
      de: `Eine **USV** (unterbrechungsfreie Stromversorgung) schützt die IT vor Ausfällen, Spannungseinbrüchen und Störungen. Hier arbeiten **Online-USV-Anlagen** nach dem **Doppelwandler-Prinzip** (Norm IEC 62040-3, Klasse VFI):

- Der **Gleichrichter** wandelt Wechselstrom in Gleichstrom.
- Am **Gleichstrom-Zwischenkreis** hängen die Batterien.
- Der **Wechselrichter** erzeugt daraus wieder sauberen 400-V-Wechselstrom.

Die Last hängt also **immer** am Wechselrichter. Fällt das Netz aus, liefern die Batterien einfach weiter Energie in den Zwischenkreis – ganz ohne Umschaltzeit.

## Modular aufgebaut
Die USV besteht aus steckbaren **Leistungsmodulen** (z. B. je 100–250 kW). Ein Modul mehr als nötig ergibt **N+1**. Defekte Module tauscht man im laufenden Betrieb.

## Wirkungsgrad
Die doppelte Umwandlung kostet Energie: Der Wirkungsgrad liegt bei rund **96–97 %**. Bei 2,3 MW Last werden so etwa 70–100 kW zu Wärme – und die muss die Kühlung wieder abführen. Im **ECO-Modus** fließt der Strom am Wechselrichter vorbei (über 99 %). Dafür ist die Last schlechter vor Netzstörungen geschützt.

## Bypass
Bei Überlast oder Defekt schaltet ein **statischer Bypass** die Last in Millisekunden direkt ans Netz.`,
      en: `A **UPS** (uninterruptible power supply) protects the IT against outages, voltage dips and disturbances. The systems here are **online UPS** units based on the **double-conversion principle** (standard IEC 62040-3, class VFI):

- The **rectifier** converts alternating current into direct current.
- The batteries are connected to the **DC link**.
- The **inverter** turns it back into clean 400 V alternating current.

So the load is **always** connected to the inverter. If the grid fails, the batteries simply keep feeding energy into the DC link – without any transfer time at all.

## Modular design
The UPS consists of plug-in **power modules** (e.g. 100–250 kW each). One module more than needed gives **N+1**. Faulty modules are replaced during operation.

## Efficiency
Converting twice costs energy: the efficiency is around **96–97%**. At a load of 2.3 MW, about 70–100 kW turn into heat – and the cooling has to remove it again. In **ECO mode** the power bypasses the inverter (over 99%). In exchange, the load is less well protected against grid disturbances.

## Bypass
In the event of overload or a defect, a **static bypass** switches the load directly to the grid within milliseconds.`,
    },
    facts: {
      de: [[`Prinzip`, `Doppelwandler (Online, VFI)`], [`Umschaltzeit`, `0 ms bei Netzausfall`], [`Wirkungsgrad`, `≈ 96–97 % (ECO-Modus > 99 %)`], [`Aufbau`, `modular, N+1, Module im Betrieb tauschbar`], [`Überbrückung`, `5–10 min mit Lithium-Ionen-Batterien`]],
      en: [[`Principle`, `double conversion (online, VFI)`], [`Transfer time`, `0 ms on grid failure`], [`Efficiency`, `≈ 96–97% (ECO mode > 99%)`], [`Design`, `modular, N+1, hot-swappable modules`], [`Bridging time`, `5–10 min with lithium-ion batteries`]],
    },
    diagram: 'powerFailure',
    related: ['el.battery', 'el.ats', 'el.pdu', 'el.nshv'],
  },

  'el.battery': {
    title: { de: `Lithium-Ionen-Batterien`, en: `Lithium-ion batteries` },
    subtitle: {
      de: `Die Batterien überbrücken 5 bis 10 Minuten – genug, bis die Generatoren laufen.`,
      en: `The batteries bridge 5 to 10 minutes – enough until the generators are running.`,
    },
    body: {
      de: `In diesen Schränken steckt die Energie für den Notfall. Die Batterien hängen am Gleichstrom-Zwischenkreis der USV. Fällt das Netz aus, liefern sie sofort Energie. Ihre **Autonomiezeit** beträgt hier etwa **5–10 Minuten**. Das klingt kurz. Aber die Generatoren brauchen nur 10–15 Sekunden. Die Reserve reicht also auch für mehrere Startversuche.

## Wie viel Energie ist das?
Im Fehlerfall muss ein Pfad die ganze Halle tragen. Für 4,6 MW und 5 Minuten brauchst du: E = P · t = 4,6 MW · 5/60 h ≈ **383 kWh**. Das entspricht etwa den Akkus von fünf bis sechs Elektroautos.

## Warum Lithium-Ionen?
Früher nutzte man **Blei-Akkus** (VRLA). Lithium-Ionen-Batterien (oft **LFP**, Lithium-Eisenphosphat) sind leichter, kleiner und halten 10–15 Jahre. Sie vertragen auch höhere Raumtemperaturen. Bei Blei gilt die Faustregel: 10 K wärmer – halbe Lebensdauer.

## Sicherheit
- Ein **BMS** (Batterie-Management-System) überwacht jede Zelle: Spannung, Temperatur und Ladezustand.
- Die größte Gefahr ist das **thermische Durchgehen** (Thermal Runaway): Eine defekte Zelle überhitzt und steckt ihre Nachbarn an.
- Deshalb steht die Batterieanlage in einem **eigenen Brandabschnitt** mit feuerbeständigen Wänden, Gasdetektion und Löschtechnik.`,
      en: `These cabinets hold the energy for emergencies. The batteries are connected to the DC link of the UPS. If the grid fails, they deliver energy immediately. Their **autonomy** here is about **5–10 minutes**. That sounds short. But the generators only need 10–15 seconds. So the reserve is enough even for several start attempts.

## How much energy is that?
In the event of a fault, one path must carry the entire hall. For 4.6 MW and 5 minutes you need: E = P · t = 4.6 MW · 5/60 h ≈ **383 kWh**. That roughly equals the batteries of five to six electric cars.

## Why lithium-ion?
In the past, **lead-acid batteries** (VRLA) were used. Lithium-ion batteries (often **LFP**, lithium iron phosphate) are lighter, smaller and last 10–15 years. They also tolerate higher room temperatures. For lead-acid the rule of thumb is: 10 K warmer – half the service life.

## Safety
- A **BMS** (battery management system) monitors every cell: voltage, temperature and state of charge.
- The biggest danger is **thermal runaway**: a defective cell overheats and sets its neighbours on fire.
- That is why the battery system is located in a **separate fire compartment** with fire-resistant walls, gas detection and extinguishing equipment.`,
    },
    facts: {
      de: [[`Autonomie`, `≈ 5–10 min bei Volllast`], [`Zellchemie`, `meist LFP (Lithium-Eisenphosphat)`], [`Lebensdauer`, `≈ 10–15 Jahre`], [`Überwachung`, `BMS je Zelle und Modul`], [`Brandschutz`, `eigener Brandabschnitt`]],
      en: [[`Autonomy`, `≈ 5–10 min at full load`], [`Cell chemistry`, `mostly LFP (lithium iron phosphate)`], [`Service life`, `≈ 10–15 years`], [`Monitoring`, `BMS per cell and module`], [`Fire protection`, `separate fire compartment`]],
    },
    diagram: 'powerFailure',
    related: ['el.ups', 'el.ats', 'site.generator', 'fire.panel'],
  },

  'el.pdu': {
    title: { de: `USV-Ausgangsverteilung (PDU)`, en: `UPS output distribution (PDU)` },
    subtitle: {
      de: `Hier wird der gesicherte Strom auf die Stromschienen der Halle verteilt – und genau gemessen.`,
      en: `This is where the secured power is distributed to the busways of the hall – and measured precisely.`,
    },
    body: {
      de: `Hinter der USV kommt die **Ausgangsverteilung**. Im Rechenzentrum sagt man oft auch **PDU** (Power Distribution Unit). Hier beginnt der **gesicherte Strom**: Alles, was hier abgeht, ist durch USV und Generatoren geschützt.

Von jedem Abgang führt eine Leitung zu einer **Stromschiene** in der Halle, je eine pro Rackreihe. Jeder Abgang hat einen eigenen Leistungsschalter. So betrifft ein Fehler nur eine Reihe.

## Messen für den PUE
Jeder Abgang hat einen **Energiezähler**. Die Summe aller Abgänge ist die **IT-Energie**. Sie steht im Nenner der wichtigsten Effizienzkennzahl:

**PUE = Gesamtenergie des Rechenzentrums / IT-Energie**

Beispiel: Die Anlage verbraucht im Jahr 117 GWh, die IT davon 100 GWh. Dann ist PUE = 1,17. Je näher am Server gemessen wird, desto genauer ist der Wert. Die Norm EN 50600-4-2 unterscheidet deshalb mehrere Messkategorien.

## Wozu die vielen Daten?
- **Kapazitätsplanung**: Wie viel Leistung ist in jeder Reihe noch frei?
- **Lastverteilung**: Sind die drei Phasen L1, L2 und L3 gleichmäßig belastet?
- **Abrechnung**: Kunden erfahren, wie viel Energie ihre Systeme verbrauchen.
- **Gesetz**: Das Energieeffizienzgesetz (EnEfG) verlangt Messungen und jährliche Berichte.`,
      en: `After the UPS comes the **output distribution**. In data centers it is often called a **PDU** (power distribution unit) as well. This is where **secured power** begins: everything that leaves here is protected by the UPS and the generators.

From each outgoing feeder, a line leads to a **busway** in the hall, one per rack row. Each feeder has its own circuit breaker. So a fault only affects one row.

## Metering for the PUE
Each feeder has an **energy meter**. The sum of all feeders is the **IT energy**. It is the denominator of the most important efficiency metric:

**PUE = total data center energy / IT energy**

Example: the facility uses 117 GWh per year, of which the IT uses 100 GWh. Then PUE = 1.17. The closer to the server you measure, the more accurate the value. The standard EN 50600-4-2 therefore distinguishes several measurement categories.

## Why all this data?
- **Capacity planning**: how much power is still free in each row?
- **Load balancing**: are the three phases L1, L2 and L3 evenly loaded?
- **Billing**: customers learn how much energy their systems use.
- **Law**: the German Energy Efficiency Act (EnEfG) requires measurements and annual reports.`,
    },
    facts: {
      de: [[`Funktion`, `Verteilung USV-Ausgang → Stromschienen`], [`Abgänge`, `je Rackreihe ein Abgang pro Pfad`], [`Messung`, `Energiezähler je Abgang`], [`Kennzahl`, `PUE = Gesamtenergie / IT-Energie`], [`Norm`, `EN 50600-4-2`]],
      en: [[`Function`, `distribution UPS output → busways`], [`Feeders`, `one per rack row and path`], [`Metering`, `energy meter per feeder`], [`Key figure`, `PUE = total energy / IT energy`], [`Standard`, `EN 50600-4-2`]],
    },
    diagram: 'pue',
    related: ['el.ups', 'h1.busway', 'el.busCross', 'cool.heatReuse'],
  },

  'el.grounding': {
    title: { de: `Erdung und Potentialausgleich`, en: `Earthing and equipotential bonding` },
    subtitle: {
      de: `Die Erdungsschiene verbindet alle Metallteile – damit zwischen ihnen nie gefährliche Spannung entsteht.`,
      en: `The earthing bar connects all metal parts – so that dangerous voltage can never occur between them.`,
    },
    body: {
      de: `Diese Kupferschiene ist die **Haupterdungsschiene**. Alle Schutzleiter und Potentialausgleichsleiter (grün-gelb) laufen hier zusammen. Sie ist mit dem **Fundamenterder** verbunden, einem Stahlband im Betonfundament des Gebäudes.

## Wozu Erdung?
- **Schutz vor elektrischem Schlag**: Bekommt ein Gehäuse durch einen Fehler Spannung, fließt ein großer Strom über den Schutzleiter. Die Sicherung löst sofort aus.
- **Potentialausgleich**: Racks, Kabeltrassen, Rohre und Stahlträger sind miteinander verbunden. Sie haben dasselbe Potential. Zwischen ihnen kann also keine gefährliche Berührungsspannung entstehen.
- **EMV**: Ein engmaschiges Erdungsnetz leitet Störungen ab. Datenleitungen arbeiten dadurch zuverlässiger.

## Blitzschutz
Schlägt ein Blitz ins Dach, leitet der **äußere Blitzschutz** den Strom über Ableitungen in die Erde. Der **innere Blitzschutz** mit **Überspannungsschutzgeräten** (SPD Typ 1, 2 und 3) begrenzt Spannungsspitzen in den Leitungen. Grundlage ist die Normenreihe DIN EN 62305.

## ESD
Auch kleine Ladungen sind gefährlich – für Elektronik. Eine **elektrostatische Entladung** (ESD) unter etwa 3.000 V spürst du nicht. Empfindliche Chips können aber schon durch viel geringere Spannungen beschädigt werden. Darum trägst du bei Arbeiten an Servern ein **Erdungsarmband**.`,
      en: `This copper bar is the **main earthing terminal**. All protective conductors and equipotential bonding conductors (green-yellow) come together here. It is connected to the **foundation earth electrode**, a steel strip in the concrete foundation of the building.

## Why earthing?
- **Protection against electric shock**: if a housing becomes live due to a fault, a large current flows through the protective conductor. The fuse or breaker trips immediately.
- **Equipotential bonding**: racks, cable trays, pipes and steel beams are connected to each other. They have the same potential. So no dangerous touch voltage can occur between them.
- **EMC**: a close-meshed earthing network drains interference. Data lines work more reliably as a result.

## Lightning protection
If lightning strikes the roof, the **external lightning protection** conducts the current to earth via down conductors. The **internal lightning protection** with **surge protective devices** (SPD type 1, 2 and 3) limits voltage peaks in the cables. The basis is the standard series EN 62305.

## ESD
Even small charges are dangerous – for electronics. You do not feel an **electrostatic discharge** (ESD) below about 3,000 V. But sensitive chips can be damaged by much lower voltages. That is why you wear an **ESD wrist strap** when working on servers.`,
    },
    facts: {
      de: [[`Leiterfarbe`, `grün-gelb (Schutz- und Potentialausgleichsleiter)`], [`Erder`, `Fundamenterder (DIN 18014)`], [`Blitzschutz`, `DIN EN 62305, SPD Typ 1/2/3`], [`Netzform`, `TN-S`], [`ESD-Schutz`, `Erdungsarmband bei Arbeiten an Hardware`]],
      en: [[`Conductor colour`, `green-yellow (protective and bonding conductors)`], [`Earth electrode`, `foundation earth electrode (DIN 18014)`], [`Lightning protection`, `EN 62305, SPD type 1/2/3`], [`Earthing system`, `TN-S`], [`ESD protection`, `wrist strap when working on hardware`]],
    },
    related: ['el.nshv', 'el.overview', 'h1.safety'],
  },

  'el.busCross': {
    title: { de: `Stromschienen-Querung im Nordflur`, en: `Busway crossing in the north corridor` },
    subtitle: {
      de: `Über deinem Kopf fließen Tausende Ampere vom Elektroraum in die Datenhalle.`,
      en: `Above your head, thousands of amperes flow from the electrical room into the data hall.`,
    },
    body: {
      de: `Schau nach oben: In etwa 4,3 m Höhe überqueren **Stromschienen** den Flur. Sie bringen den gesicherten Strom aus den Elektroräumen in die Datenhallen. Orange ist Pfad A, violett Pfad B.

## Warum Schienen statt Kabel?
Eine **Stromschiene** (Schienenverteiler, engl. Busway) besteht aus flachen Kupfer- oder Aluminiumleitern in einem Metallgehäuse. Rechne: Für 2,3 MW – die halbe Last von Halle 1 – fließen bei 400 V und cos φ = 0,95 etwa **3.500 A**, denn I = P / (√3 · U · cos φ). Dafür bräuchtest du viele dicke Kabel parallel. Schienen sind dagegen:
- **kompakter** und schneller montiert (vorgefertigte Elemente),
- **verlustarm** durch große Querschnitte,
- mit **weniger Brandlast**, weil kaum Kunststoffisolierung brennen kann.

Fällt ein Pfad aus, muss der andere die ganze Last tragen. Dafür ist jeder Pfad ausgelegt.

## Sicher durch die Wand
Wo die Schiene eine Wand durchquert, sitzt eine **Brandschottung**. Sie verhindert, dass sich Feuer und Rauch von Raum zu Raum ausbreiten.

## Wasser nie über Strom
Die Kaltwasserrohre im Flur hängen tiefer (≈ 3,4 m) als die Schienen. Tropft ein Rohr, läuft das Wasser nach unten – nicht auf die Stromschiene.`,
      en: `Look up: at a height of about 4.3 m, **busways** cross the corridor. They carry the secured power from the electrical rooms into the data halls. Orange is path A, violet is path B.

## Why busways instead of cables?
A **busway** (busbar trunking) consists of flat copper or aluminium conductors in a metal housing. Do the maths: for 2.3 MW – half the load of Hall 1 – about **3,500 A** flow at 400 V and cos φ = 0.95, because I = P / (√3 · U · cos φ). You would need many thick cables in parallel for that. Busways, by contrast, are:
- **more compact** and faster to install (prefabricated elements),
- **low-loss** thanks to large cross-sections,
- lower in **fire load**, because there is hardly any plastic insulation that could burn.

If one path fails, the other one must carry the entire load. Each path is designed for this.

## Safely through the wall
Where the busway passes through a wall, there is a **fire stop**. It prevents fire and smoke from spreading from room to room.

## Never water above power
The chilled-water pipes in the corridor hang lower (≈ 3.4 m) than the busways. If a pipe drips, the water runs downwards – not onto the busway.`,
    },
    facts: {
      de: [[`Höhe`, `≈ 4,3 m über dem Flur`], [`Pfade`, `A (orange) und B (violett)`], [`Strom je Pfad`, `≈ 3.500 A im Normalbetrieb (2,3 MW)`], [`Leitermaterial`, `Kupfer oder Aluminium`], [`Wanddurchführung`, `mit Brandschottung`]],
      en: [[`Height`, `≈ 4.3 m above the corridor floor`], [`Paths`, `A (orange) and B (violet)`], [`Current per path`, `≈ 3,500 A in normal operation (2.3 MW)`], [`Conductor material`, `copper or aluminium`], [`Wall penetration`, `with fire stop`]],
    },
    diagram: 'power2N',
    related: ['el.pdu', 'h1.busway', 'cool.pipes', 'el.overview'],
  },

  // ---------------------------------------------------------------------------
  // Kühlung (Kältezentrale, Rohrnetz, Klimagalerien, Wärmerückgewinnung)
  // ---------------------------------------------------------------------------
  'cool.overview': {
    title: { de: `Kältezentrale – Überblick`, en: `Chiller plant – overview` },
    subtitle: {
      de: `Jede Kilowattstunde, die die Server verbrauchen, wird zu Wärme – und muss von hier aus wieder hinaus.`,
      en: `Every kilowatt-hour the servers use becomes heat – and has to leave the building from here.`,
    },
    body: {
      de: `Server wandeln fast die gesamte elektrische Energie in **Wärme** um. Energie geht nicht verloren (Energieerhaltungssatz). Halle 1 erzeugt bei 4,6 MW IT-Last also auch rund 4,6 MW Wärme – so viel wie 2.300 Heizlüfter mit je 2 kW.

## Die Wärmekette
- **Chip → Luft** (Halle 1) oder **Chip → Flüssigkeit** (Halle 2)
- **Luft → Kaltwasser** im Kühlregister der Klimagalerie (Vorlauf ≈ 20 °C, Rücklauf ≈ 30 °C)
- **Kaltwasser → Glykolkreis** in der Kältezentrale: frei über Wärmeübertrager oder mit Kältemaschinen
- **Glykol → Außenluft** in den Rückkühlern – oder als nutzbare Wärme ins **Fernwärmenetz**

## Was steht hier?
**Kältemaschinen** (Kaltwassersätze), **Plattenwärmeübertrager** für die freie Kühlung, **Pumpengruppen**, **Pufferspeicher** und die **Wasseraufbereitung**. Alle wichtigen Teile sind redundant (mindestens **N+1**). Fällt eine Pumpe oder Kältemaschine aus, übernimmt die Reserve.

## Physik im Alltag
Wärme fließt von selbst nur von warm nach kalt. Ist die Außenluft kälter als das Wasser, reicht ein Wärmeübertrager. Ist es draußen zu warm, braucht man eine **Kältemaschine**. Sie „pumpt“ die Wärme mit elektrischer Energie bergauf – wie ein Kühlschrank.`,
      en: `Servers convert almost all of their electrical energy into **heat**. Energy is never lost (conservation of energy). So at 4.6 MW of IT load, Hall 1 also produces about 4.6 MW of heat – as much as 2,300 fan heaters of 2 kW each.

## The heat chain
- **Chip → air** (Hall 1) or **chip → liquid** (Hall 2)
- **Air → chilled water** in the cooling coil of the air gallery (supply ≈ 20 °C, return ≈ 30 °C)
- **Chilled water → glycol loop** in the chiller plant: for free via heat exchangers or with chillers
- **Glycol → outside air** in the dry coolers – or as usable heat into the **district heating network**

## What is in here?
**Chillers**, **plate heat exchangers** for free cooling, **pump groups**, **buffer tanks** and **water treatment**. All important parts are redundant (at least **N+1**). If a pump or chiller fails, the spare takes over.

## Everyday physics
Heat only flows by itself from warm to cold. If the outside air is colder than the water, a heat exchanger is enough. If it is too warm outside, you need a **chiller**. It "pumps" the heat uphill using electrical energy – like a refrigerator.`,
    },
    facts: {
      de: [[`Wärmelast Halle 1`, `≈ 4,6 MW`], [`Kaltwasser`, `≈ 20 °C Vorlauf / 30 °C Rücklauf`], [`Facility Water Halle 2`, `≈ 30–32 °C Vorlauf`], [`Rückkühlung`, `12 Rückkühler, Glykolkreis`], [`Redundanz`, `mindestens N+1`]],
      en: [[`Heat load Hall 1`, `≈ 4.6 MW`], [`Chilled water`, `≈ 20 °C supply / 30 °C return`], [`Facility water Hall 2`, `≈ 30–32 °C supply`], [`Heat rejection`, `12 dry coolers, glycol loop`], [`Redundancy`, `at least N+1`]],
    },
    diagram: 'coolingLoop',
    related: ['cool.chiller', 'cool.freeCooling', 'cool.pumps', 'cool.buffer', 'site.dryCooler'],
  },

  'cool.chiller': {
    title: { de: `Kältemaschine (Kaltwassersatz)`, en: `Chiller` },
    subtitle: {
      de: `Die Kältemaschine pumpt Wärme von kalt nach warm – wirklich nötig ist sie nur an warmen Tagen.`,
      en: `The chiller pumps heat from cold to warm – it is only really needed on warm days.`,
    },
    body: {
      de: `Ein **Kaltwassersatz** kühlt Wasser mit einem **Kältekreis** – nach dem gleichen Prinzip wie dein Kühlschrank, nur über 10.000-mal stärker. Im Kreis fließt ein **Kältemittel**, das schon bei niedrigen Temperaturen verdampft.

## Vier Stationen des Kältekreises
- **Verdampfer**: Das Kältemittel verdampft bei niedrigem Druck. Dabei nimmt es Wärme aus dem Kaltwasser auf.
- **Verdichter** (Kompressor): Er saugt den Dampf an und verdichtet ihn. Druck und Temperatur steigen.
- **Verflüssiger** (Kondensator): Das heiße Gas gibt seine Wärme an den Glykolkreis ab und wird wieder flüssig.
- **Expansionsventil**: Es senkt den Druck. Der Kreis beginnt von vorn.

## Leistungszahl (COP)
**COP = Kälteleistung / elektrische Leistung**. Beispiel: 1.500 kW Kälte bei 250 kW Strom ergibt COP 6. Je kleiner der Temperaturunterschied zwischen Kaltwasser und Außenluft ist, desto höher ist der COP. Darum lohnt sich warmes Kaltwasser: 20 °C statt früher 6–12 °C.

## Kältemittel
Ältere Kältemittel wie R-134a haben ein hohes **Treibhauspotential** (GWP): 1 kg wirkt wie über eine Tonne CO₂. Die EU-F-Gase-Verordnung schränkt solche Stoffe schrittweise ein. Neue Anlagen nutzen z. B. **R-1234ze** (GWP unter 10) oder natürliche Kältemittel wie **Propan** (R-290) oder **Ammoniak** (R-717).`,
      en: `A **chiller** cools water using a **refrigeration cycle** – the same principle as your fridge, only more than 10,000 times more powerful. A **refrigerant** circulates in the cycle; it evaporates even at low temperatures.

## Four stages of the refrigeration cycle
- **Evaporator**: the refrigerant evaporates at low pressure. In doing so, it absorbs heat from the chilled water.
- **Compressor**: it draws in the vapour and compresses it. Pressure and temperature rise.
- **Condenser**: the hot gas releases its heat to the glycol loop and turns liquid again.
- **Expansion valve**: it lowers the pressure. The cycle starts again.

## Coefficient of performance (COP)
**COP = cooling capacity / electrical power**. Example: 1,500 kW of cooling with 250 kW of electricity gives a COP of 6. The smaller the temperature difference between chilled water and outside air, the higher the COP. That is why warm chilled water pays off: 20 °C instead of the 6–12 °C used in the past.

## Refrigerants
Older refrigerants such as R-134a have a high **global warming potential** (GWP): 1 kg has the effect of more than one tonne of CO₂. The EU F-gas Regulation restricts such substances step by step. New systems use e.g. **R-1234ze** (GWP below 10) or natural refrigerants such as **propane** (R-290) or **ammonia** (R-717).`,
    },
    facts: {
      de: [[`Prinzip`, `Kompressionskältekreis`], [`Kaltwasser`, `≈ 20 °C Vorlauf / 30 °C Rücklauf`], [`COP`, `typisch 5–8, bei Teillast höher`], [`Wärmeabgabe`, `über den Glykolkreis an die Rückkühler`], [`Kältemittel`, `z. B. R-1234ze, R-290 (Propan), R-717 (Ammoniak)`]],
      en: [[`Principle`, `vapour-compression cycle`], [`Chilled water`, `≈ 20 °C supply / 30 °C return`], [`COP`, `typically 5–8, higher at part load`], [`Heat rejection`, `via the glycol loop to the dry coolers`], [`Refrigerants`, `e.g. R-1234ze, R-290 (propane), R-717 (ammonia)`]],
    },
    diagram: 'coolingLoop',
    related: ['cool.freeCooling', 'cool.overview', 'site.dryCooler', 'cool.heatReuse'],
  },

  'cool.freeCooling': {
    title: { de: `Freie Kühlung (Plattenwärmeübertrager)`, en: `Free cooling (plate heat exchanger)` },
    subtitle: {
      de: `Ist es draußen kühl genug, bleiben die Kältemaschinen aus – die Außenluft kühlt fast zum Nulltarif.`,
      en: `When it is cool enough outside, the chillers stay off – the outside air cools almost for free.`,
    },
    body: {
      de: `Dieser **Plattenwärmeübertrager** verbindet zwei Kreisläufe, ohne dass sie sich mischen: das **Kaltwasser** der Hallen und den **Glykolkreis** der Rückkühler. Viele dünne Edelstahlplatten bilden abwechselnd Kanäle für beide Seiten. Die Wärme wandert durch die Platten vom wärmeren zum kälteren Medium.

## Drei Betriebsarten
- **Volle freie Kühlung**: Bis etwa 12–14 °C Außentemperatur kühlt das Glykol das Kaltwasser allein auf 20 °C. Die Kältemaschinen sind aus. Nur Pumpen und Ventilatoren brauchen Strom.
- **Teilweise freie Kühlung**: Bei milderem Wetter kühlt der Wärmeübertrager das 30 °C warme Rücklaufwasser vor. Die Kältemaschine erledigt nur noch den Rest.
- **Mechanische Kühlung**: An heißen Tagen arbeiten die Kältemaschinen allein.

## Warum das so viel bringt
In Deutschland ist es die meiste Zeit des Jahres kühler als 15 °C. Weil das Kaltwasser mit 20 °C relativ warm ist, kann die Anlage an den meisten Stunden ganz oder teilweise frei kühlen. Das senkt den **PUE** deutlich.

Diese Art heißt **indirekte freie Kühlung**: Außenluft kommt nie in die Halle. So gelangen weder Staub noch Abgase oder feuchte Luft zu den Servern.`,
      en: `This **plate heat exchanger** connects two loops without mixing them: the **chilled water** of the halls and the **glycol loop** of the dry coolers. Many thin stainless-steel plates form alternating channels for both sides. The heat passes through the plates from the warmer to the colder medium.

## Three operating modes
- **Full free cooling**: up to an outside temperature of about 12–14 °C, the glycol alone cools the chilled water to 20 °C. The chillers are off. Only pumps and fans need electricity.
- **Partial free cooling**: in milder weather, the heat exchanger pre-cools the 30 °C return water. The chiller only does the rest.
- **Mechanical cooling**: on hot days, the chillers work alone.

## Why this makes such a difference
In Germany it is colder than 15 °C for most of the year. Because the chilled water is relatively warm at 20 °C, the plant can cool fully or partly for free during most hours. This lowers the **PUE** significantly.

This method is called **indirect free cooling**: outside air never enters the hall. So no dust, exhaust gases or humid air reach the servers.`,
    },
    facts: {
      de: [[`Bauart`, `Plattenwärmeübertrager aus Edelstahl`], [`Volle freie Kühlung`, `bis ≈ 12–14 °C Außentemperatur`], [`Teilweise freie Kühlung`, `bis ≈ 22–24 °C Außentemperatur`], [`Kältemaschinen`, `aus bzw. nur für die Spitze`], [`Prinzip`, `indirekt – keine Außenluft in der Halle`]],
      en: [[`Design`, `stainless-steel plate heat exchanger`], [`Full free cooling`, `up to ≈ 12–14 °C outside`], [`Partial free cooling`, `up to ≈ 22–24 °C outside`], [`Chillers`, `off, or only for peaks`], [`Principle`, `indirect – no outside air in the hall`]],
    },
    diagram: 'coolingLoop',
    related: ['site.dryCooler', 'cool.chiller', 'cool.pumps', 'cool.overview'],
  },

  'cool.pumps': {
    title: { de: `Pumpengruppe`, en: `Pump group` },
    subtitle: {
      de: `Pumpen halten das Wasser in Bewegung – dank Frequenzumrichtern so sparsam wie möglich.`,
      en: `Pumps keep the water moving – as efficiently as possible thanks to variable-speed drives.`,
    },
    body: {
      de: `Ohne Pumpen steht der Kreislauf still – und die Hallen würden in wenigen Minuten überhitzen. Deshalb gibt es immer mindestens **eine Pumpe mehr als nötig (N+1)**. Fällt eine aus oder wird sie gewartet, übernimmt die Reserve automatisch.

## Wie viel Wasser fließt?
Für 4,6 MW Wärme und 10 K Temperaturunterschied gilt: ṁ = P / (c · ΔT) = 4.600 kW / (4,19 kJ/(kg·K) · 10 K) ≈ **110 kg/s**. Das sind rund **400 m³ pro Stunde**. Ein Sportbecken mit 500 m³ wäre in gut einer Stunde durchgepumpt.

## Frequenzumrichter
Die Motoren laufen nicht stur mit voller Drehzahl. Ein **Frequenzumrichter** (FU) passt die Drehzahl an den Bedarf an. Das lohnt sich enorm, denn es gelten die **Affinitätsgesetze**:
- Förderstrom ~ Drehzahl
- Förderhöhe (Druck) ~ Drehzahl²
- Leistung ~ Drehzahl³

Bei 80 % Drehzahl braucht eine Pumpe nur noch 0,8³ ≈ **51 %** der Leistung. Darum laufen oft lieber alle Pumpen langsam als wenige schnell.

## Gemessen und geregelt
Druck- und Durchflusssensoren melden ständig Werte an die Gebäudeleittechnik. Sie regelt die Pumpen so, dass jedes Kühlregister genug Wasser bekommt.`,
      en: `Without pumps the loop stands still – and the halls would overheat within a few minutes. That is why there is always at least **one pump more than needed (N+1)**. If one fails or is being serviced, the spare takes over automatically.

## How much water flows?
For 4.6 MW of heat and a temperature difference of 10 K: ṁ = P / (c · ΔT) = 4,600 kW / (4.19 kJ/(kg·K) · 10 K) ≈ **110 kg/s**. That is about **400 m³ per hour**. A 500 m³ sports pool would be pumped through in just over an hour.

## Variable-speed drives
The motors do not stubbornly run at full speed. A **variable frequency drive** (VFD) adapts the speed to the demand. This pays off enormously, because the **affinity laws** apply:
- Flow ~ speed
- Head (pressure) ~ speed²
- Power ~ speed³

At 80% speed, a pump needs only 0.8³ ≈ **51%** of the power. That is why it is often better to run all pumps slowly than a few fast.

## Measured and controlled
Pressure and flow sensors constantly report values to the building management system. It controls the pumps so that every cooling coil gets enough water.`,
    },
    facts: {
      de: [[`Redundanz`, `N+1`], [`Durchfluss Halle 1`, `≈ 110 l/s (≈ 400 m³/h) bei ΔT 10 K`], [`Antrieb`, `Elektromotor mit Frequenzumrichter`], [`Faustregel`, `Leistung ~ Drehzahl³`], [`Überwachung`, `Druck, Durchfluss, Temperatur`]],
      en: [[`Redundancy`, `N+1`], [`Flow Hall 1`, `≈ 110 l/s (≈ 400 m³/h) at ΔT 10 K`], [`Drive`, `electric motor with variable frequency drive`], [`Rule of thumb`, `power ~ speed³`], [`Monitoring`, `pressure, flow, temperature`]],
    },
    diagram: 'coolingLoop',
    related: ['cool.pipes', 'cool.buffer', 'cool.chiller', 'cool.fanWall'],
  },

  'cool.buffer': {
    title: { de: `Pufferspeicher`, en: `Buffer tanks` },
    subtitle: {
      de: `Die großen Tanks speichern Kälte und überbrücken die Minuten, in denen die Kältemaschinen neu starten.`,
      en: `The large tanks store cold water and bridge the minutes while the chillers restart.`,
    },
    body: {
      de: `Nach einem Stromausfall laufen die Server dank USV sofort weiter. Die **Kältemaschinen** bleiben aber zunächst stehen, denn sie hängen meist nicht an der USV. Nach dem Start der Generatoren brauchen sie oft **mehrere Minuten**, bis sie wieder volle Leistung liefern. Die Server erzeugen in dieser Zeit weiter Wärme.

## Kälte auf Vorrat
Hier helfen die **Pufferspeicher**: große, gedämmte Tanks voller Kaltwasser. Pumpen und Lüfter sind meist ebenfalls über eine USV gesichert. Sie schicken das gespeicherte Kaltwasser weiter durch die Kühlregister. So bleibt die Zuluft kühl, bis die Kältemaschinen wieder laufen.

## Rechenbeispiel
Wie viel Wärme passt in 100 m³ Wasser, das sich um 8 K erwärmen darf?
Q = m · c · ΔT = 100.000 kg · 4,19 kJ/(kg·K) · 8 K ≈ 3,35 GJ ≈ **930 kWh**.
Damit kann der Speicher 5 MW Wärme etwa **11 Minuten** lang aufnehmen.

## Weitere Aufgaben
- Speicher gleichen kurze Lastschwankungen aus. Die Kältemaschinen schalten dadurch seltener ein und aus.
- Wichtig ist die **Schichtung**: Kälteres Wasser ist schwerer und bleibt unten, wärmeres Wasser schwimmt oben. Temperaturfühler in mehreren Höhen zeigen, wie viel Kälte noch im Speicher ist.`,
      en: `After a power failure, the servers keep running immediately thanks to the UPS. The **chillers**, however, stop at first, because they are usually not connected to the UPS. After the generators start, they often need **several minutes** to deliver full output again. During this time the servers keep producing heat.

## Cold on stock
This is where the **buffer tanks** help: large, insulated tanks full of chilled water. Pumps and fans are usually also backed up by a UPS. They keep sending the stored chilled water through the cooling coils. So the supply air stays cool until the chillers are running again.

## Example calculation
How much heat fits into 100 m³ of water that may warm up by 8 K?
Q = m · c · ΔT = 100,000 kg · 4.19 kJ/(kg·K) · 8 K ≈ 3.35 GJ ≈ **930 kWh**.
With this, the tank can absorb 5 MW of heat for about **11 minutes**.

## Further tasks
- Tanks smooth out short load fluctuations. As a result, the chillers switch on and off less often.
- **Stratification** is important: colder water is heavier and stays at the bottom, warmer water floats on top. Temperature sensors at several heights show how much cold is still stored in the tank.`,
    },
    facts: {
      de: [[`Aufgabe`, `Kälte speichern, Neustart überbrücken`], [`Beispiel`, `100 m³ bei ΔT 8 K ≈ 930 kWh`], [`Überbrückung`, `≈ 11 min bei 5 MW (Beispiel)`], [`Ausstattung`, `Wärmedämmung, Temperaturfühler in mehreren Höhen`], [`Zusatznutzen`, `weniger Schaltspiele der Kältemaschinen`]],
      en: [[`Purpose`, `store cold, bridge the restart`], [`Example`, `100 m³ at ΔT 8 K ≈ 930 kWh`], [`Bridging time`, `≈ 11 min at 5 MW (example)`], [`Equipment`, `insulation, temperature sensors at several heights`], [`Extra benefit`, `fewer chiller start/stop cycles`]],
    },
    diagram: 'coolingLoop',
    related: ['cool.pumps', 'cool.chiller', 'el.ups', 'el.ats'],
  },

  'cool.pipes': {
    title: { de: `Kaltwasserleitungen im Nordflur`, en: `Chilled-water pipes in the north corridor` },
    subtitle: {
      de: `Blau hin, rot zurück: Diese Rohre bringen 20 °C kaltes Wasser zu den Hallen und 30 °C warmes zurück.`,
      en: `Blue out, red back: these pipes bring 20 °C water to the halls and carry 30 °C water back.`,
    },
    body: {
      de: `Im Nordflur laufen die großen **Kaltwasserleitungen** von der Kältezentrale zu den Klimagalerien der Hallen:

- **Vorlauf** (blau): ≈ 20 °C kaltes Wasser zu den Kühlregistern
- **Rücklauf** (rot): ≈ 30 °C warmes Wasser zurück zur Kältezentrale

Die **Spreizung**, also die Temperaturdifferenz, beträgt 10 K. Je größer sie ist, desto weniger Wasser muss für dieselbe Wärme fließen – und desto kleiner können Rohre und Pumpen sein.

## Dämmung
Die Rohre sind **gedämmt**. So nimmt das Wasser unterwegs kaum Wärme auf. Bei kälterem Wasser würde sich ohne Dämmung **Kondenswasser** bilden: Die Luft kühlt an der kalten Oberfläche unter ihren **Taupunkt** ab, und Feuchtigkeit schlägt sich nieder.

## Kennzeichnung
Im Modell sind die Rohre komplett eingefärbt, damit du den Kreislauf leicht verfolgen kannst. Echte Rohre sind meist silbern oder grau ummantelt. Schilder und Farbbänder nach **DIN 2403** zeigen dort Medium und **Fließrichtung**.

## Planungsregeln
- Die Rohre hängen **unter** den Stromschienen: Wasser nie über Strom.
- **Absperrklappen** teilen das Netz in Abschnitte. So kann man ein Stück reparieren, ohne alles abzuschalten.
- Die Stahlrohre sind typischerweise für 16 bar ausgelegt (PN 16).`,
      en: `The large **chilled-water pipes** run along the north corridor from the chiller plant to the air galleries of the halls:

- **Supply** (blue): water at ≈ 20 °C to the cooling coils
- **Return** (red): water at ≈ 30 °C back to the chiller plant

The temperature difference between supply and return is 10 K. The larger it is, the less water has to flow for the same heat – and the smaller the pipes and pumps can be.

## Insulation
The pipes are **insulated**. So the water hardly picks up any heat on the way. With colder water, **condensation** would form without insulation: the air cools below its **dew point** at the cold surface, and moisture is deposited.

## Marking
In the model the pipes are fully coloured so that you can follow the loop easily. Real pipes usually have a silver or grey jacket. There, labels and colour bands according to the German standard **DIN 2403** show the medium and the **flow direction**.

## Design rules
- The pipes hang **below** the busways: never water above power.
- **Isolation valves** divide the network into sections. So one section can be repaired without shutting everything down.
- The steel pipes are typically designed for 16 bar (PN 16).`,
    },
    facts: {
      de: [[`Vorlauf`, `≈ 20 °C (blau)`], [`Rücklauf`, `≈ 30 °C (rot)`], [`Spreizung`, `10 K`], [`Höhe`, `≈ 3,4 m, unter den Stromschienen`], [`Kennzeichnung (real)`, `DIN 2403: Schilder, Farbbänder, Pfeile`]],
      en: [[`Supply`, `≈ 20 °C (blue)`], [`Return`, `≈ 30 °C (red)`], [`Temperature difference`, `10 K`], [`Height`, `≈ 3.4 m, below the busways`], [`Marking (real)`, `DIN 2403: labels, colour bands, arrows`]],
    },
    diagram: 'coolingLoop',
    related: ['cool.pumps', 'cool.coil', 'el.busCross', 'cool.overview'],
  },

  'cool.water': {
    title: { de: `Wasseraufbereitung`, en: `Water treatment` },
    subtitle: {
      de: `Aufbereitetes Wasser schützt Rohre, Pumpen und Wärmeübertrager vor Korrosion und Ablagerungen.`,
      en: `Treated water protects pipes, pumps and heat exchangers against corrosion and deposits.`,
    },
    body: {
      de: `Wasser ist ein ideales Kühlmittel. Doch Leitungswasser enthält **Kalk**, **Sauerstoff** und **Keime**. Im Kühlkreislauf richten sie Schaden an:

- **Kalk** setzt sich in Wärmeübertragern ab. Schon eine dünne Schicht verschlechtert den Wärmeübergang deutlich.
- **Sauerstoff** lässt Stahlrohre **korrodieren** (rosten). Rostpartikel verstopfen feine Kanäle.
- **Bakterien** bilden Schleim (Biofilm). Im Sprühwasser der adiabatischen Kühlung können gefährliche **Legionellen** wachsen.

## Was hier passiert
- **Enthärtung oder Umkehrosmose** entfernen Kalk und Salze.
- **Dosieranlagen** geben Korrosionsschutzmittel zu und halten den pH-Wert leicht basisch.
- **Filter** im Nebenstrom holen ständig Partikel aus dem Wasser.
- **Messgeräte** überwachen Leitfähigkeit, pH-Wert und Trübung.

Die geschlossenen Kreise werden einmal befüllt und kaum nachgespeist. Wasser verbraucht vor allem die **adiabatische Kühlung**. Für Anlagen, in denen Wasser versprüht wird oder verdunstet, gelten in Deutschland strenge Hygieneregeln (z. B. 42. BImSchV, VDI 2047).

## Kennzahl WUE
**WUE = Wasserverbrauch pro Jahr / IT-Energie pro Jahr**, in Liter pro kWh. Beispiel: 6.000 m³ Wasser bei 60 GWh IT-Energie ergeben 6.000.000 l / 60.000.000 kWh = **0,1 l/kWh**. Anlagen mit Verdunstungskühltürmen liegen oft bei über 1 l/kWh.`,
      en: `Water is an ideal coolant. But tap water contains **limescale**, **oxygen** and **germs**. In the cooling loop they cause damage:

- **Limescale** deposits in heat exchangers. Even a thin layer clearly worsens the heat transfer.
- **Oxygen** makes steel pipes **corrode** (rust). Rust particles clog fine channels.
- **Bacteria** form slime (biofilm). Dangerous **legionella** can grow in the spray water of adiabatic cooling.

## What happens here
- **Softening or reverse osmosis** removes limescale and salts.
- **Dosing systems** add corrosion inhibitors and keep the pH value slightly alkaline.
- **Side-stream filters** constantly remove particles from the water.
- **Instruments** monitor conductivity, pH value and turbidity.

The closed loops are filled once and hardly need topping up. Water is mainly consumed by **adiabatic cooling**. For systems in which water is sprayed or evaporated, strict hygiene rules apply in Germany (e.g. 42nd BImSchV, VDI 2047).

## Key figure WUE
**WUE = annual water use / annual IT energy**, in litres per kWh. Example: 6,000 m³ of water with 60 GWh of IT energy gives 6,000,000 l / 60,000,000 kWh = **0.1 l/kWh**. Sites with evaporative cooling towers are often above 1 l/kWh.`,
    },
    facts: {
      de: [[`Gefahren`, `Kalk, Korrosion, Biofilm, Legionellen`], [`Aufbereitung`, `Enthärtung/Umkehrosmose, Dosierung, Filter`], [`Überwachung`, `pH-Wert, Leitfähigkeit, Trübung`], [`Kennzahl`, `WUE in l/kWh`], [`Hygiene`, `z. B. 42. BImSchV, VDI 2047`]],
      en: [[`Risks`, `limescale, corrosion, biofilm, legionella`], [`Treatment`, `softening/reverse osmosis, dosing, filters`], [`Monitoring`, `pH value, conductivity, turbidity`], [`Key figure`, `WUE in l/kWh`], [`Hygiene`, `e.g. 42nd BImSchV, VDI 2047`]],
    },
    related: ['site.dryCooler', 'cool.pipes', 'h2.cdu', 'cool.heatReuse'],
  },

  'cool.coil': {
    title: { de: `Kühlregister in der Klimagalerie`, en: `Cooling coils in the air gallery` },
    subtitle: {
      de: `Hier gibt die warme Hallenluft ihre Wärme an das Kaltwasser ab.`,
      en: `This is where the warm hall air passes its heat to the chilled water.`,
    },
    body: {
      de: `Du stehst in der **Klimagalerie** auf der **Rückluftseite**. Hier kommt die warme Luft (≈ 38 °C) aus dem Deckenplenum der Halle an. Vor dir steht eine lange Wand aus **Kühlregistern**. Ein Kühlregister ist ein **Luft-Wasser-Wärmeübertrager**: viele Kupferrohre, in denen Kaltwasser fließt, mit dicht gepackten Aluminium-**Lamellen** dazwischen. Die Lamellen vergrößern die Oberfläche enorm.

## Temperaturen
- Luft: ≈ 38 °C hinein, ≈ 24 °C hinaus
- Wasser: ≈ 20 °C hinein, ≈ 30 °C hinaus

Luft und Wasser strömen gegeneinander (**Gegenstrom**). So kann die Luft bis auf etwa 4 K an die Wassertemperatur heran abkühlen.

## Filter
Vor den Registern sitzen **Filter** (z. B. Klasse ISO ePM10). Sie halten Staub von Registern und Servern fern. Ein Sensor misst, wie stark der Filter die Luft bremst (Differenzdruck). Steigt der Wert zu stark, wird der Filter getauscht.

## Kein Kondenswasser
Das Kaltwasser ist mit 20 °C wärmer als der **Taupunkt** der Hallenluft. An den Lamellen bildet sich deshalb praktisch kein Kondenswasser. Die Luftfeuchte bleibt stabil, und Energie für Entfeuchtung entfällt. Eine **Kondensatwanne** mit **Leckagemelder** sichert trotzdem ab.`,
      en: `You are standing in the **air gallery** on the **return-air side**. The warm air (≈ 38 °C) from the ceiling plenum of the hall arrives here. In front of you is a long wall of **cooling coils**. A cooling coil is an **air-to-water heat exchanger**: many copper tubes carrying chilled water, with densely packed aluminium **fins** in between. The fins enlarge the surface enormously.

## Temperatures
- Air: ≈ 38 °C in, ≈ 24 °C out
- Water: ≈ 20 °C in, ≈ 30 °C out

Air and water flow in opposite directions (**counterflow**). This allows the air to cool down to within about 4 K of the water temperature.

## Filters
**Filters** (e.g. class ISO ePM10) sit in front of the coils. They keep dust away from the coils and the servers. A sensor measures how much the filter slows down the air (differential pressure). If the value rises too much, the filter is replaced.

## No condensate
At 20 °C, the chilled water is warmer than the **dew point** of the hall air. So practically no condensate forms on the fins. The humidity stays stable, and no energy is needed for dehumidification. A **drip tray** with a **leak detector** still provides extra safety.`,
    },
    facts: {
      de: [[`Luft`, `≈ 38 °C → ≈ 24 °C`], [`Wasser`, `≈ 20 °C → ≈ 30 °C`], [`Bauart`, `Kupferrohre mit Aluminiumlamellen, Gegenstrom`], [`Filter`, `z. B. ISO ePM10, Differenzdruck überwacht`], [`Kondensat`, `praktisch keins (Wasser über dem Taupunkt)`]],
      en: [[`Air`, `≈ 38 °C → ≈ 24 °C`], [`Water`, `≈ 20 °C → ≈ 30 °C`], [`Design`, `copper tubes with aluminium fins, counterflow`], [`Filters`, `e.g. ISO ePM10, differential pressure monitored`], [`Condensate`, `practically none (water above dew point)`]],
    },
    diagram: 'airflow',
    related: ['cool.fanWall', 'h1.hotAisle', 'cool.pipes', 'h1.coldAisle'],
  },

  'cool.fanWall': {
    title: { de: `Lüfterwand (Fan Wall)`, en: `Fan wall` },
    subtitle: {
      de: `Viele Ventilatoren drücken die gekühlte Luft in die Halle – beide Wände zusammen fast eine Million Kubikmeter pro Stunde.`,
      en: `Many fans push the cooled air into the hall – both walls together almost one million cubic metres per hour.`,
    },
    body: {
      de: `Die **Lüfterwand** trennt die Klimagalerie von der Datenhalle. Viele Ventilatoren sitzen hier in einem Raster neben- und übereinander. Sie saugen die abgekühlte Luft (≈ 24 °C) durch die Kühlregister und blasen sie langsam in die **Kaltgänge**. Die Halle hat an beiden Enden eine solche Wand.

## Wie viel Luft?
Für 4,6 MW Wärme und ΔT = 14 K gilt: V = P / (ρ · c · ΔT) = 4.600 kW / (1,2 kJ/(m³·K) · 14 K) ≈ **274 m³/s**. Das sind knapp **1 Million m³ pro Stunde**, also etwa eine halbe Million pro Wand.

## EC-Ventilatoren
**EC** steht für „electronically commutated“: ein bürstenloser Motor mit eingebauter Elektronik. Er ist sehr effizient und stufenlos regelbar.

## Geregelt nach Druck
Sensoren messen den Druckunterschied zwischen Kaltgang und Warmgang. Die Lüfter halten im Kaltgang einen **kleinen Überdruck** von wenigen Pascal. Dann bekommt jeder Server genug Luft.

## Viele kleine statt wenige große
Fällt ein Lüfter aus, drehen die anderen etwas schneller (**N+1**). Eine Rückschlagklappe verhindert, dass Luft durch die Lücke zurückströmt. Und es spart Strom: Zehn Lüfter mit 80 % Drehzahl fördern so viel Luft wie acht mit 100 %. Sie brauchen aber nur 10 · 0,8³ ≈ 5,1 statt 8 Leistungseinheiten – rund 36 % weniger.`,
      en: `The **fan wall** separates the air gallery from the data hall. Many fans sit here in a grid, side by side and on top of each other. They draw the cooled air (≈ 24 °C) through the cooling coils and blow it slowly into the **cold aisles**. The hall has such a wall at both ends.

## How much air?
For 4.6 MW of heat and ΔT = 14 K: V = P / (ρ · c · ΔT) = 4,600 kW / (1.2 kJ/(m³·K) · 14 K) ≈ **274 m³/s**. That is almost **1 million m³ per hour**, or about half a million per wall.

## EC fans
**EC** stands for "electronically commutated": a brushless motor with built-in electronics. It is very efficient and its speed can be adjusted continuously.

## Controlled by pressure
Sensors measure the pressure difference between cold aisle and hot aisle. The fans keep a **slight overpressure** of a few pascals in the cold aisle. Then every server gets enough air.

## Many small instead of a few large
If one fan fails, the others turn a little faster (**N+1**). A backdraft damper prevents air from flowing back through the gap. And it saves power: ten fans at 80% speed move as much air as eight at 100%. But they need only 10 · 0.8³ ≈ 5.1 instead of 8 units of power – about 36% less.`,
    },
    facts: {
      de: [[`Zuluft`, `≈ 24 °C`], [`Luftmenge Halle 1`, `≈ 274 m³/s (knapp 1 Mio. m³/h)`], [`Ventilatoren`, `EC, drehzahlgeregelt, N+1`], [`Regelgröße`, `Differenzdruck Kaltgang – Warmgang`], [`Spareffekt`, `Leistung ~ Drehzahl³`]],
      en: [[`Supply air`, `≈ 24 °C`], [`Airflow Hall 1`, `≈ 274 m³/s (almost 1 million m³/h)`], [`Fans`, `EC, speed-controlled, N+1`], [`Control variable`, `differential pressure cold aisle – hot aisle`], [`Saving effect`, `power ~ speed³`]],
    },
    diagram: 'airflow',
    related: ['cool.coil', 'h1.coldAisle', 'h1.hotAisle', 'h1.sensors'],
  },

  'cool.heatReuse': {
    title: { de: `Wärmerückgewinnung`, en: `Heat recovery station` },
    subtitle: {
      de: `Statt die Wärme in die Luft zu blasen, heizt das Rechenzentrum von hier aus Wohnungen in der Stadt.`,
      en: `Instead of blowing the heat into the air, the data center heats homes in the city from here.`,
    },
    body: {
      de: `Ein Rechenzentrum ist eigentlich eine riesige **Heizung**. In dieser Station wird seine Abwärme nutzbar gemacht und in das **Fernwärmenetz** der Stadt eingespeist (orange Leitungen).

## Das Temperaturproblem
Fernwärmenetze brauchen meist 70–90 °C. Das Rücklaufwasser aus Halle 1 hat nur ≈ 30 °C, das aus der KI-Halle 2 bis etwa 45 °C. Deshalb heben **Großwärmepumpen** die Temperatur an. Sie arbeiten wie Kältemaschinen, nur wird hier die **warme Seite** genutzt.

Je wärmer die Quelle, desto effizienter die Wärmepumpe. Mit 45 °C Quelltemperatur erreicht sie z. B. eine Leistungszahl (COP) von 4–5: Aus 1 MW Strom und 3–4 MW Abwärme werden 4–5 MW Heizwärme. Darum passt die Flüssigkeitskühlung von Halle 2 so gut zur Wärmenutzung.

## ERF – die Kennzahl
**ERF (Energy Reuse Factor) = weitergenutzte Energie / Gesamtenergie des Rechenzentrums**. Das **Energieeffizienzgesetz (EnEfG)** verlangt von neuen Rechenzentren einen ERF von mindestens **10 %** (Betriebsbeginn ab Juli 2026), **15 %** (ab Juli 2027) bzw. **20 %** (ab Juli 2028). Gemessen wird nach **EN 50600-4-6**. Strom für Anlagen, die nur die Abwärme aufwerten (z. B. Wärmepumpen), zählt beim PUE neuer Rechenzentren nicht mit (§ 11 Abs. 2 EnEfG).

## Die Herausforderung
Im Sommer braucht kaum jemand Heizwärme, das Rechenzentrum produziert aber das ganze Jahr. Wärmespeicher, Warmwasserbereitung und Industriekunden helfen, die Wärme ganzjährig abzugeben.`,
      en: `A data center is really a giant **heater**. Here its waste heat flows into the city's **district heating network** (orange pipes).

## The temperature problem
District heating networks usually need 70–90 °C. The return water from Hall 1 is only ≈ 30 °C, from AI Hall 2 up to about 45 °C. So **large heat pumps** raise the temperature. They work like chillers, but here the **warm side** is used.

The warmer the source, the more efficient the heat pump. With a 45 °C source its coefficient of performance (COP) is about 4–5: 1 MW of electricity plus 3–4 MW of waste heat give 4–5 MW of heat. That is why the liquid-cooled Hall 2 suits heat reuse so well.

## ERF – the key figure
**ERF (energy reuse factor) = reused energy / total data center energy**. The German **Energy Efficiency Act (EnEfG)** requires new data centers to reach at least **10%** (operation from July 2026), **15%** (from July 2027) or **20%** (from July 2028). It is measured according to **EN 50600-4-6**. Electricity for plants that only upgrade the waste heat (e.g. heat pumps) is excluded from the PUE of new data centers (§ 11(2) EnEfG).

## The challenge
In summer hardly anyone needs heating, yet the data center produces heat all year. Heat storage, hot water and industrial customers help.`,
    },
    facts: {
      de: [[`Abnehmer`, `städtisches Fernwärmenetz`], [`Quelltemperatur`, `≈ 30 °C (Halle 1) bis ≈ 45 °C (Halle 2)`], [`Fernwärme-Vorlauf`, `typisch 70–90 °C`], [`Technik`, `Wärmeübertrager und Großwärmepumpen`], [`EnEfG (neue RZ)`, `ERF ≥ 10 % (2026), 15 % (2027), 20 % (2028)`]],
      en: [[`Customer`, `municipal district heating network`], [`Source temperature`, `≈ 30 °C (Hall 1) to ≈ 45 °C (Hall 2)`], [`District heating supply`, `typically 70–90 °C`], [`Technology`, `heat exchangers and large heat pumps`], [`EnEfG (new DCs)`, `ERF ≥ 10% (2026), 15% (2027), 20% (2028)`]],
    },
    diagram: 'pue',
    related: ['h2.cdu', 'cool.chiller', 'site.renewables', 'el.pdu'],
  },

  // ---------------------------------------------------------------------------
  // Datenhalle 1 (Luftführung, Stromschienen, Sensoren, Brandschutz)
  // ---------------------------------------------------------------------------
  'h1.coldAisle': {
    title: { de: `Kaltgang`, en: `Cold aisle` },
    subtitle: {
      de: `Hier saugen die Server ihre Kühlluft an – in der ganzen Halle steht kühle Luft bereit.`,
      en: `This is where the servers draw in their cooling air – cool air is available everywhere in the hall.`,
    },
    body: {
      de: `Du stehst in einem **Kaltgang**. Er ist 2,4 m breit. Links und rechts zeigen die **Fronten** der Racks zu dir. Server saugen Luft vorne an und blasen sie hinten wieder aus. Das heißt **Front-to-Back-Luftstrom**.

## Geflutete Halle
Die Lüfterwände an beiden Hallenenden blasen kühle Luft (≈ 24 °C) längs durch die Gänge. Die ganze Halle außerhalb der Warmgänge ist mit kühler Luft „geflutet“. Ein Doppelboden ist nicht nötig. Die Luft strömt langsam, damit es nicht zieht.

## Wie kalt muss es sein?
Gar nicht so kalt! Die US-Fachorganisation **ASHRAE** empfiehlt für die Ansaugluft von IT-Geräten **18–27 °C**. Früher kühlte man Rechenzentren auf 18–20 °C herunter. Heute weiß man: Wärmere Zuluft spart viel Energie, weil die Anlage öfter frei kühlen kann. Die Server bleiben trotzdem sicher.

## Worauf du achten kannst
- **Blindplatten** schließen leere Höheneinheiten. Sonst strömt heiße Luft von hinten nach vorne zurück (**Rezirkulation**).
- Die Lochtüren der Racks lassen die Luft fast ungehindert durch.
- Sensoren an den Rackfronten messen die Ansaugtemperatur oben, in der Mitte und unten.

Hier ist es angenehm kühl, aber laut. Bei längeren Arbeiten trägst du Gehörschutz.`,
      en: `You are standing in a **cold aisle**. It is 2.4 m wide. On the left and right, the **fronts** of the racks face you. Servers draw in air at the front and blow it out at the back. This is called **front-to-back airflow**.

## Flooded hall
The fan walls at both ends of the hall blow cool air (≈ 24 °C) lengthways through the aisles. The whole hall outside the hot aisles is "flooded" with cool air. A raised floor is not needed. The air flows slowly so that there is no draught.

## How cold does it have to be?
Not that cold! The US professional organisation **ASHRAE** recommends **18–27 °C** for the inlet air of IT equipment. In the past, data centers were cooled down to 18–20 °C. Today we know: warmer supply air saves a lot of energy, because the plant can use free cooling more often. The servers still remain safe.

## What to look out for
- **Blanking panels** close empty rack units. Otherwise hot air flows from the back to the front (**recirculation**).
- The perforated rack doors let the air through almost unhindered.
- Sensors on the rack fronts measure the inlet temperature at the top, in the middle and at the bottom.

It is pleasantly cool here, but loud. For longer work you wear hearing protection.`,
    },
    facts: {
      de: [[`Breite`, `2,4 m`], [`Zulufttemperatur`, `≈ 24 °C`], [`ASHRAE-Empfehlung`, `18–27 °C Ansaugtemperatur`], [`Luftführung`, `Front-to-Back, Halle geflutet`], [`Zubehör`, `Blindplatten gegen Rezirkulation`]],
      en: [[`Width`, `2.4 m`], [`Supply air temperature`, `≈ 24 °C`], [`ASHRAE recommendation`, `18–27 °C inlet temperature`], [`Airflow`, `front-to-back, flooded hall`], [`Accessories`, `blanking panels against recirculation`]],
    },
    diagram: 'airflow',
    related: ['h1.hotAisle', 'cool.fanWall', 'h1.sensors', 'rack.blanking'],
  },

  'h1.hotAisle': {
    title: { de: `Eingehauster Warmgang`, en: `Contained hot aisle` },
    subtitle: {
      de: `Hinter den Racks wird es heiß – die Einhausung führt die warme Luft wie ein Kamin nach oben.`,
      en: `Behind the racks it gets hot – the containment guides the warm air upwards like a chimney.`,
    },
    body: {
      de: `Du stehst im **Warmgang** zwischen zwei Rackreihen. Hier zeigen die **Rückseiten** der Server zu dir. Die Luft ist etwa **38 °C** warm, also 14 K wärmer als im Kaltgang. Wände und Türen an den Gangenden schließen den Gang ein. Das nennt man **Einhausung** (Containment).

## Ein Kamin bis unter die Decke
Der Gang ist nach oben offen bis zur Hallendecke in 5 m Höhe. Warme Luft ist leichter und steigt auf. Durch Öffnungen gelangt sie ins **Deckenplenum**, einen Hohlraum über der Decke. Von dort strömt sie zu den Klimagalerien zurück.

## Warum einhausen?
- **Keine Mischung**: Kalte und warme Luft bleiben getrennt. Kein Server saugt heiße Abluft an.
- **Höhere Rücklufttemperatur**: Das Kühlregister bekommt 38 °C statt vielleicht 28 °C. Je größer der Temperaturunterschied, desto mehr Wärme nimmt es auf.
- **Mehr freie Kühlung**: Wärmeres Wasser lässt sich öfter ohne Kältemaschine zurückkühlen.
- **Weniger Luft**: Die Lüfter bewegen nur so viel Luft, wie die Server brauchen.

## Arbeiten im Warmgang
Hier hängen die Rack-PDUs und viele Kabel. Arbeite nicht zu lange am Stück, trink genug und trage Gehörschutz. Die Türen schließen selbsttätig, damit die Trennung erhalten bleibt.`,
      en: `You are standing in the **hot aisle** between two rack rows. Here the **backs** of the servers face you. The air is about **38 °C**, i.e. 14 K warmer than in the cold aisle. Walls and doors at the ends enclose the aisle. This is called **containment**.

## A chimney up to the ceiling
The aisle is open upwards to the hall ceiling at a height of 5 m. Warm air is lighter and rises. Through openings it reaches the **ceiling plenum**, a void above the ceiling. From there it flows back to the air galleries.

## Why containment?
- **No mixing**: cold and warm air stay separate. No server draws in hot exhaust air.
- **Higher return temperature**: the cooling coil receives 38 °C instead of perhaps 28 °C. The larger the temperature difference, the more heat it absorbs.
- **More free cooling**: warmer water can be cooled back without a chiller more often.
- **Less air**: the fans only move as much air as the servers need.

## Working in the hot aisle
The rack PDUs and lots of cables hang here. Do not work too long at a stretch, drink enough and wear hearing protection. The doors close by themselves so that the separation is maintained.`,
    },
    facts: {
      de: [[`Temperatur`, `≈ 38 °C (typisch 35–45 °C)`], [`Breite`, `1,2 m`], [`Bauart`, `Einhausung als Kamin bis 5 m`], [`Rückweg der Luft`, `Deckenplenum → Klimagalerien`], [`Erwärmung im Server`, `≈ 14 K`]],
      en: [[`Temperature`, `≈ 38 °C (typically 35–45 °C)`], [`Width`, `1.2 m`], [`Design`, `containment as a chimney up to 5 m`], [`Air return path`, `ceiling plenum → air galleries`], [`Temperature rise in the server`, `≈ 14 K`]],
    },
    diagram: 'airflow',
    related: ['h1.coldAisle', 'cool.coil', 'rack.pdu', 'h1.fire'],
  },

  'h1.busway': {
    title: { de: `Stromschienen A und B über den Racks`, en: `Busways A and B above the racks` },
    subtitle: {
      de: `Zwei getrennte Stromschienen pro Reihe versorgen jedes Rack doppelt.`,
      en: `Two separate busways per row supply every rack twice.`,
    },
    body: {
      de: `Über jeder Rackreihe laufen zwei **Stromschienen**: **A in Orange** und **B in Violett**. Sie werden an der Nordwand aus den Elektroräumen A1 und B1 eingespeist. Weil beide Pfade komplett getrennt sind, kann eine ganze Schiene ausfallen oder gewartet werden – die Racks laufen über die andere weiter.

## Abgangskästen
An der Schiene stecken **Abgangskästen** (Tap-off Boxes). Jeder Kasten hat eigene **Leitungsschutzschalter** und ein Kabel mit Stecker zur **Rack-PDU**. Die Kästen lassen sich unter Spannung aufstecken. Kommt ein neues Rack, ist es in Minuten angeschlossen – ohne neue Kabel quer durch die Halle.

## Rechnen mit Drehstrom
Ein Rack braucht bis zu **15 kW**. Ein Drehstromanschluss mit 32 A schafft S = √3 · 400 V · 32 A ≈ **22 kVA**. Das reicht mit Reserve. Eine Reihe mit 24 Racks braucht bis zu 360 kW. Daraus folgt I = 360.000 W / (√3 · 400 V · 0,95) ≈ **550 A**. Darum hat jede Schiene z. B. 800 A Nennstrom.

## Messung
Die Schiene misst Strom und Leistung je Phase. So sieht die Leitwarte jederzeit, wie stark jede Reihe belastet ist.`,
      en: `Two **busways** run above every rack row: **A in orange** and **B in violet**. They are fed at the north wall from electrical rooms A1 and B1. Because both paths are completely separate, an entire busway can fail or be maintained – the racks keep running on the other one.

## Tap-off boxes
**Tap-off boxes** are plugged into the busway. Each box has its own **circuit breakers** and a cable with a plug to the **rack PDU**. The boxes can be plugged in while the busway is live. When a new rack arrives, it is connected within minutes – without new cables across the hall.

## Calculating with three-phase power
A rack needs up to **15 kW**. A three-phase connection with 32 A delivers S = √3 · 400 V · 32 A ≈ **22 kVA**. That is enough, with a reserve. A row of 24 racks needs up to 360 kW. This gives I = 360,000 W / (√3 · 400 V · 0.95) ≈ **550 A**. That is why each busway is rated at e.g. 800 A.

## Metering
The busway measures current and power per phase. So the control room can see at any time how heavily each row is loaded.`,
    },
    facts: {
      de: [[`Pfade`, `A (orange) und B (violett)`], [`Höhe`, `≈ 3,2 m über dem Boden`], [`Nennstrom`, `z. B. 800 A je Schiene`], [`Rackanschluss`, `400 V Drehstrom, 32 A (≈ 22 kVA)`], [`Abgangskästen`, `unter Spannung steckbar, mit Schutzschaltern`]],
      en: [[`Paths`, `A (orange) and B (violet)`], [`Height`, `≈ 3.2 m above the floor`], [`Rated current`, `e.g. 800 A per busway`], [`Rack connection`, `400 V three-phase, 32 A (≈ 22 kVA)`], [`Tap-off boxes`, `pluggable while live, with circuit breakers`]],
    },
    diagram: 'power2N',
    related: ['rack.pdu', 'el.busCross', 'el.pdu', 'h1.overview'],
  },

  'h1.sensors': {
    title: { de: `Sensoren in der Halle`, en: `Sensors in the hall` },
    subtitle: {
      de: `Hunderte Messpunkte melden Temperatur, Feuchte, Druck und Leckagen an die Leitwarte.`,
      en: `Hundreds of measuring points report temperature, humidity, pressure and leaks to the control room.`,
    },
    body: {
      de: `Damit die Kühlung genau so stark arbeitet wie nötig, braucht sie **Messwerte**. In der Halle sind deshalb viele Sensoren verteilt:

- **Temperatursensoren** an den Rackfronten, oben, in der Mitte und unten. Entscheidend ist die **Ansaugtemperatur** der Server, nicht die Raumtemperatur.
- **Feuchtesensoren**: Zu feuchte Luft kann kondensieren, zu trockene Luft begünstigt elektrostatische Entladungen.
- **Differenzdrucksensoren** zwischen Kalt- und Warmgang. Nach ihnen regeln die Lüfterwände ihre Drehzahl.
- **Leckagesensoren**: Sensorkabel am Boden unter Wasserleitungen und Kühlregistern melden schon wenige Tropfen.
- **Türkontakte** an den Einhausungen: Eine offene Tür stört die Luftführung.

## Vom Sensor zur Leitwarte
Die Sensoren sprechen Protokolle wie **Modbus TCP**, **BACnet/IP** oder **SNMP**. Ihre Daten laufen über ein eigenes **Management-Netz** in einem getrennten **VLAN** zur Gebäudeleittechnik und zum **DCIM** (Data Center Infrastructure Management). Dort entstehen Wärmebilder der Halle, Trends und Alarme.

## Warum so viele?
Jeder Hotspot – eine Stelle, an der ein Server zu warme Luft ansaugt – soll sofort auffallen. Mit genauen Daten kann man die Zuluft wärmer einstellen und bleibt trotzdem sicher. Jedes Grad mehr spart Energie.`,
      en: `For the cooling to work exactly as hard as necessary, it needs **measurements**. That is why many sensors are distributed throughout the hall:

- **Temperature sensors** on the rack fronts, at the top, in the middle and at the bottom. What matters is the **inlet temperature** of the servers, not the room temperature.
- **Humidity sensors**: air that is too humid can condense; air that is too dry favours electrostatic discharge.
- **Differential pressure sensors** between cold and hot aisle. The fan walls control their speed based on them.
- **Leak sensors**: sensor cables on the floor below water pipes and cooling coils report even a few drops.
- **Door contacts** on the containment: an open door disturbs the airflow.

## From sensor to control room
The sensors speak protocols such as **Modbus TCP**, **BACnet/IP** or **SNMP**. Their data travels over a separate **management network** in its own **VLAN** to the building management system and to **DCIM** (data center infrastructure management). There, heat maps of the hall, trends and alarms are created.

## Why so many?
Every hotspot – a place where a server draws in air that is too warm – should be noticed immediately. With precise data, the supply air can be set warmer while staying safe. Every extra degree saves energy.`,
    },
    facts: {
      de: [[`Temperatur`, `an den Rackfronten, in 3 Höhen`], [`Druck`, `Differenzdruck Kalt-/Warmgang (wenige Pa)`], [`Leckage`, `Sensorkabel am Boden`], [`Protokolle`, `Modbus TCP, BACnet/IP, SNMP`], [`Auswertung`, `Gebäudeleittechnik, DCIM, Leitwarte`]],
      en: [[`Temperature`, `on the rack fronts, at 3 heights`], [`Pressure`, `differential pressure cold/hot aisle (a few Pa)`], [`Leaks`, `sensor cables on the floor`], [`Protocols`, `Modbus TCP, BACnet/IP, SNMP`], [`Evaluation`, `building management, DCIM, NOC`]],
    },
    diagram: 'airflow',
    related: ['ops.dcim', 'cool.fanWall', 'h1.coldAisle', 'ops.videowall'],
  },

  'h1.fire': {
    title: { de: `Branderkennung und Löschdüsen in der Halle`, en: `Fire detection and extinguishing nozzles in the hall` },
    subtitle: {
      de: `Dünne Rohre saugen ständig Luft an – so wird Rauch erkannt, lange bevor du ihn riechen könntest.`,
      en: `Thin pipes constantly draw in air – so smoke is detected long before you could smell it.`,
    },
    body: {
      de: `Schau an die Decke: Dort laufen zwei Arten von Rohren.

## Ansaugrauchmelder
Die dünnen Kunststoffrohre mit kleinen Löchern gehören zu einem **Ansaugrauchmelder** (RAS). Oft wird er nach einem bekannten Produkt **VESDA** genannt. Ein Lüfter saugt ständig Luft aus der Halle an. Ein Laser prüft sie in einer Messkammer auf kleinste Rauchpartikel. Das System ist um ein Vielfaches empfindlicher als ein normaler Rauchmelder. Es bemerkt schon ein überhitztes Netzteil oder ein schmorendes Kabel.

Es gibt mehrere Stufen. Zuerst geht eine **Vorwarnung** an die Leitwarte. Dann kann jemand nachsehen, bevor überhaupt ein Feuer entsteht. Erst höhere Stufen lösen **Brandalarm** aus.

## Löschdüsen
Die größeren Metallrohre mit **Düsen** gehören zur **Inertgas-Löschanlage**. Im Brandfall strömt hier Gas aus der Löschgaszentrale in die Halle. Es senkt den Sauerstoffgehalt, bis das Feuer erlischt. Die Server werden dabei nicht beschädigt – anders als bei Wasser.

## Doppelt bestätigt
Damit nicht aus Versehen gelöscht wird, müssen **zwei unabhängige Melder** den Brand bestätigen (**Zweimelderabhängigkeit**). Vorher warnen Hupen und Blitzleuchten. Alle Personen verlassen die Halle sofort.`,
      en: `Look at the ceiling: two kinds of pipes run there.

## Aspirating smoke detection
The thin plastic pipes with small holes belong to an **aspirating smoke detector** (ASD). It is often called **VESDA**, after a well-known product. A fan constantly draws in air from the hall. A laser checks it in a measuring chamber for the tiniest smoke particles. The system is many times more sensitive than a normal smoke detector. It already notices an overheating power supply or a smouldering cable.

There are several stages. First, an **early warning** goes to the control room. Then someone can check before a fire even starts. Only higher stages trigger a **fire alarm**.

## Extinguishing nozzles
The larger metal pipes with **nozzles** belong to the **inert gas extinguishing system**. In a fire, gas flows through them from the fire suppression room into the hall. It lowers the oxygen content until the fire goes out. The servers are not damaged – unlike with water.

## Confirmed twice
To prevent an accidental discharge, **two independent detectors** must confirm the fire (**two-detector dependency**). Before that, horns and flashing lights give a warning. Everyone leaves the hall immediately.`,
    },
    facts: {
      de: [[`Erkennung`, `Ansaugrauchmelder (RAS, „VESDA“)`], [`Alarmstufen`, `Vorwarnung → Alarm → Löschung`], [`Löschmittel`, `Inertgas aus der Löschgaszentrale`], [`Auslösung`, `Zweimelderabhängigkeit`], [`Verhalten`, `bei Alarm die Halle sofort verlassen`]],
      en: [[`Detection`, `aspirating smoke detector (ASD, "VESDA")`], [`Alarm stages`, `early warning → alarm → extinguishing`], [`Agent`, `inert gas from the fire suppression room`], [`Release`, `two-detector dependency`], [`Behaviour`, `leave the hall immediately on alarm`]],
    },
    related: ['fire.gas', 'fire.panel', 'h1.hotAisle'],
  },

  // ---------------------------------------------------------------------------
  // Rack-Strom und KI-Halle (Flüssigkeitskühlung, DC-Versorgung)
  // ---------------------------------------------------------------------------
  'rack.pdu': {
    title: { de: `Rack-PDUs A und B`, en: `Rack PDUs A and B` },
    subtitle: {
      de: `Zwei intelligente Steckdosenleisten pro Rack – jede kann allein das ganze Rack versorgen.`,
      en: `Two intelligent power strips per rack – each one alone can supply the whole rack.`,
    },
    body: {
      de: `An der Rückseite des Racks hängen senkrecht zwei **Rack-PDUs** (Power Distribution Units): **PDU A** (orange) und **PDU B** (violett). Jede PDU hat einen Drehstromanschluss mit **400 V, 32 A** vom Abgangskasten der Stromschiene. Die Steckdosen liefern jeweils **230 V** – zwischen einem Außenleiter und dem Neutralleiter.

## Zwei Netzteile, zwei Pfade
Jeder Server hat **zwei Netzteile**. Netzteil 1 steckt in PDU A, Netzteil 2 in PDU B. Im Normalbetrieb teilen sich beide die Last. Fällt Pfad A aus, übernimmt Netzteil 2 sofort alles.

**Wichtige Regel**: Im Normalbetrieb darf jede PDU höchstens zur Hälfte ausgelastet sein. Sonst wäre die verbleibende PDU im Fehlerfall überlastet – und das Rack würde trotz Redundanz ausfallen.

## Intelligente PDU
- **Steckdosen**: IEC C13 (bis 10 A) und C19 (bis 16 A), verteilt auf die drei Phasen L1, L2 und L3.
- **Messung** von Strom und Energie, oft je Steckdose.
- **Schaltbar**: Ein hängender Server lässt sich aus der Ferne neu starten.
- **Netzwerkanschluss**: Die PDU ist über das Management-Netz per Web, **SNMP** oder REST-Schnittstelle (z. B. Redfish) erreichbar.
- **Sensoren** für Temperatur und Feuchte im Rack.

Achte auf **Phasensymmetrie**: Die Last sollte gleichmäßig auf L1 bis L3 verteilt sein.`,
      en: `Two **rack PDUs** (power distribution units) hang vertically at the back of the rack: **PDU A** (orange) and **PDU B** (violet). Each PDU has a three-phase connection with **400 V, 32 A** from the tap-off box on the busway. The sockets each supply **230 V** – between one line conductor and the neutral conductor.

## Two power supplies, two paths
Every server has **two power supplies**. Power supply 1 is plugged into PDU A, power supply 2 into PDU B. In normal operation both share the load. If path A fails, power supply 2 immediately takes over everything.

**Important rule**: in normal operation, each PDU may be loaded to at most half its capacity. Otherwise the remaining PDU would be overloaded in the event of a fault – and the rack would fail despite the redundancy.

## Intelligent PDU
- **Sockets**: IEC C13 (up to 10 A) and C19 (up to 16 A), distributed across the three phases L1, L2 and L3.
- **Metering** of current and energy, often per socket.
- **Switchable**: a hung server can be restarted remotely.
- **Network connection**: the PDU can be reached via the management network over the web, **SNMP** or a REST interface (e.g. Redfish).
- **Sensors** for temperature and humidity in the rack.

Pay attention to **phase balance**: the load should be evenly distributed across L1 to L3.`,
    },
    facts: {
      de: [[`Anzahl`, `2 pro Rack (A und B)`], [`Anschluss`, `400 V Drehstrom, 32 A (≈ 22 kVA)`], [`Steckdosen`, `C13 / C19, 230 V`], [`Funktionen`, `Messen, Schalten, Sensoren, SNMP`], [`Regel`, `jede PDU ≤ 50 % im Normalbetrieb`]],
      en: [[`Number`, `2 per rack (A and B)`], [`Connection`, `400 V three-phase, 32 A (≈ 22 kVA)`], [`Sockets`, `C13 / C19, 230 V`], [`Functions`, `metering, switching, sensors, SNMP`], [`Rule`, `each PDU ≤ 50% in normal operation`]],
    },
    diagram: 'power2N',
    related: ['h1.busway', 'srv.psu', 'rack.overview', 'rack.cabling'],
  },

  'h2.cdu': {
    title: { de: `CDU – Kühlmittelverteiler`, en: `CDU – coolant distribution unit` },
    subtitle: {
      de: `Die CDU trennt das Gebäudewasser vom Kühlkreis der GPU-Racks und regelt ihn präzise.`,
      en: `The CDU separates the facility water from the cooling loop of the GPU racks and controls it precisely.`,
    },
    body: {
      de: `Ein KI-Rack mit **120 kW** lässt sich mit Luft kaum noch kühlen. Halle 2 nutzt deshalb **Flüssigkeitskühlung**. Die **CDU** (Coolant Distribution Unit) ist die Schaltstelle. Sie verbindet zwei getrennte Kreisläufe über einen **Plattenwärmeübertrager**:

- **Facility Water System (FWS)**: Gebäudewasser aus der Kältezentrale, Vorlauf ≈ 30–32 °C.
- **Technology Cooling System (TCS)**: ein kleiner, sehr sauberer Kreis zu den Racks und Kühlplatten. Im Modell: Vorlauf cyan, Rücklauf magenta.

## Warum zwei Kreise?
- Die Kühlplatten haben feinste Kanäle. Schmutz aus dem großen Gebäudenetz würde sie verstopfen. Der TCS wird deshalb sehr fein gefiltert.
- Leckt ein Schlauch im Rack, tritt nur wenig Flüssigkeit aus.
- Die CDU regelt Temperatur, Druck und Durchfluss genau für die empfindliche IT.

## Was steckt drin?
Redundante **Pumpen** (N+1), der Wärmeübertrager, Filter, ein **Ausdehnungsgefäß** und viele Sensoren. Die CDU hält die Vorlauftemperatur über dem **Taupunkt**, damit nichts kondensiert.

## Wie viel fließt?
Für 120 kW bei 10 K Erwärmung: ṁ = 120 kW / (4,19 kJ/(kg·K) · 10 K) ≈ 2,9 kg/s ≈ **170 l/min** pro Rack. Der Rücklauf aus den Racks hat etwa **45 °C** – ideal für die Wärmerückgewinnung.`,
      en: `A 120 kW AI rack can hardly be cooled with air any more. Hall 2 therefore uses **liquid cooling**. The **CDU** (coolant distribution unit) is the control centre. It connects two separate loops via a **plate heat exchanger**:

- **Facility water system (FWS)**: building water from the chiller plant, supply ≈ 30–32 °C.
- **Technology cooling system (TCS)**: a small, very clean loop to the racks and cold plates. In the model: supply cyan, return magenta.

## Why two loops?
- The cold plates have extremely fine channels. Dirt from the large building network would clog them. The TCS is therefore filtered very finely.
- If a hose leaks in the rack, only a small amount of liquid escapes.
- The CDU controls temperature, pressure and flow precisely for the sensitive IT.

## What is inside?
Redundant **pumps** (N+1), the heat exchanger, filters, an **expansion tank** and many sensors. The CDU keeps the supply temperature above the **dew point** so that nothing condenses.

## How much flows?
For 120 kW with a temperature rise of 10 K: ṁ = 120 kW / (4.19 kJ/(kg·K) · 10 K) ≈ 2.9 kg/s ≈ **170 l/min** per rack. The return flow from the racks is about **45 °C** – ideal for heat recovery.`,
    },
    facts: {
      de: [[`Leistung je Rack`, `≈ 120 kW`], [`FWS-Vorlauf`, `≈ 30–32 °C`], [`TCS-Rücklauf`, `≈ 45 °C`], [`Durchfluss`, `≈ 170 l/min je Rack (ΔT 10 K)`], [`Ausstattung`, `Pumpen N+1, Filter, Leckageüberwachung`]],
      en: [[`Power per rack`, `≈ 120 kW`], [`FWS supply`, `≈ 30–32 °C`], [`TCS return`, `≈ 45 °C`], [`Flow`, `≈ 170 l/min per rack (ΔT 10 K)`], [`Equipment`, `pumps N+1, filters, leak monitoring`]],
    },
    diagram: 'liquidCooling',
    related: ['h2.coldPlate', 'h2.overview', 'cool.heatReuse', 'h2.gpuRack'],
  },

  'h2.coldPlate': {
    title: { de: `Kühlplatten im Compute-Einschub`, en: `Cold plates in the compute tray` },
    subtitle: {
      de: `Kupferplatten sitzen direkt auf den Chips – die Flüssigkeit holt die Wärme dort ab, wo sie entsteht.`,
      en: `Copper plates sit directly on the chips – the liquid picks up the heat right where it is produced.`,
    },
    body: {
      de: `Dieser aufgeschnittene **Compute-Einschub** zeigt das Prinzip **Direct-to-Chip** (DLC, Direct Liquid Cooling). Auf jeder GPU und CPU sitzt eine **Kühlplatte** (Cold Plate) aus Kupfer. Zwischen Chip und Platte liegt eine dünne **Wärmeleitschicht**. Sie füllt winzige Unebenheiten aus.

## Innen: Mikrokanäle
In der Kühlplatte führen sehr feine Kanäle das Kühlmittel dicht an der heißen Fläche vorbei. Eine moderne GPU gibt **1.000 W und mehr** ab – so viel wie ein Toaster, konzentriert auf einen Chip. So viel Wärme kann Luft nicht mehr abführen.

## Warum Flüssigkeit?
Wasser nimmt pro Liter rund **3.500-mal mehr Wärme** auf als Luft. Es muss deshalb nicht kalt sein: Chips dürfen im Betrieb 70–90 °C warm werden. Kühlmittel mit 30–40 °C reicht völlig. Das spart Kältemaschinen und liefert verwertbare Abwärme.

## Verteiler und Kupplungen
- **Manifolds** (Verteilerrohre) an der Rack-Rückseite versorgen alle Einschübe parallel.
- **Schnellkupplungen** (Quick Disconnects) schließen beim Abziehen tropffrei. So kann man einen Einschub im Betrieb tauschen.
- Schläuche verbinden die Kühlplatten in jedem Einschub.

## Nicht alles geht ins Wasser
Etwa **80–90 %** der Wärme fließen in die Flüssigkeit. Den Rest (Speicher, Netzteile, Netzwerkkarten) kühlt weiter Luft. Ihn übernehmen die Lüfterwände der Halle.`,
      en: `This cut-open **compute tray** shows the **direct-to-chip** principle (DLC, direct liquid cooling). A copper **cold plate** sits on every GPU and CPU. A thin **thermal interface material** lies between chip and plate. It fills tiny unevenness.

## Inside: microchannels
Very fine channels inside the cold plate guide the coolant closely past the hot surface. A modern GPU gives off **1,000 W and more** – as much as a toaster, concentrated on one chip. Air can no longer remove that much heat.

## Why liquid?
Per litre, water absorbs about **3,500 times more heat** than air. So it does not have to be cold: chips may run at 70–90 °C. Coolant at 30–40 °C is completely sufficient. This saves chillers and provides usable waste heat.

## Manifolds and couplings
- **Manifolds** (distribution pipes) at the back of the rack supply all trays in parallel.
- **Quick disconnects** close drip-free when unplugged. This allows a tray to be swapped during operation.
- Hoses connect the cold plates inside each tray.

## Not everything goes into the water
About **80–90%** of the heat flows into the liquid. The rest (memory, power supplies, network cards) is still cooled by air. The fan walls of the hall take care of it.`,
    },
    facts: {
      de: [[`Prinzip`, `Direct-to-Chip, einphasig (Kühlmittel bleibt flüssig)`], [`Wärme je GPU`, `≈ 1.000 W und mehr`], [`Anteil in der Flüssigkeit`, `≈ 80–90 % der Wärme`], [`Kupplungen`, `tropffreie Schnellkupplungen`], [`Restwärme`, `Luft → Lüfterwände`]],
      en: [[`Principle`, `direct-to-chip, single-phase (coolant stays liquid)`], [`Heat per GPU`, `≈ 1,000 W and more`], [`Share into the liquid`, `≈ 80–90% of the heat`], [`Couplings`, `drip-free quick disconnects`], [`Residual heat`, `air → fan walls`]],
    },
    diagram: 'liquidCooling',
    related: ['h2.cdu', 'h2.gpuRack', 'cool.fanWall', 'srv.cpu'],
  },

  'h2.power': {
    title: { de: `Stromversorgung im KI-Rack`, en: `Power supply in the AI rack` },
    subtitle: {
      de: `Netzteil-Einschübe erzeugen Gleichstrom, den eine dicke Kupferschiene zu den Einschüben bringt.`,
      en: `Power shelves generate direct current that a thick copper busbar delivers to the trays.`,
    },
    body: {
      de: `Ein KI-Rack braucht rund **120 kW** – so viel wie acht Cloud-Racks aus Halle 1. Ein einzelner 32-A-Anschluss reicht dafür nicht mehr. Das Rack hat mehrere Drehstromanschlüsse, z. B. mit je 63 A, an den Pfaden **A und B**. Die Stromschienen in Halle 2 tragen deshalb sehr hohe Ströme: Eine Reihe mit zehn solcher Racks braucht schon rund 1,2 MW. Das sind bei 400 V knapp **1.800 A**.

## Netzteil-Einschübe
Im Rack stecken **Power Shelves**. Jeder Einschub enthält mehrere Netzteile. Sie wandeln den Wechselstrom in **Gleichstrom mit rund 50 V** (48–54 V) um. Fällt ein Netzteil aus, übernehmen die anderen (**N+1**).

## Die Gleichstromschiene
An der Rückseite läuft eine senkrechte **Kupferschiene**. Rechne: I = P / U = 120.000 W / 50 V = **2.400 A**. Bei so hohen Strömen zählt jedes Mikroohm: Schon 0,05 mΩ Widerstand ergeben P = I² · R = 2.400² · 0,00005 Ω ≈ 290 W Verlust. Deshalb ist die Schiene so dick und so kurz.

## Blick nach vorn
Künftige Racks sollen mehrere hundert Kilowatt brauchen. Hersteller entwickeln deshalb Konzepte mit **höherer Gleichspannung** (z. B. 800 V). Höhere Spannung bedeutet kleineren Strom – das Prinzip kennst du schon vom Umspannwerk.`,
      en: `An AI rack needs about **120 kW** – as much as eight cloud racks in Hall 1. A single 32 A connection is no longer enough. The rack has several three-phase connections, e.g. with 63 A each, on paths **A and B**. The busways in Hall 2 therefore carry very high currents: a row of ten such racks already needs about 1.2 MW. At 400 V that is almost **1,800 A**.

## Power shelves
**Power shelves** sit inside the rack. Each shelf contains several power supplies. They convert alternating current into **direct current at about 50 V** (48–54 V). If one power supply fails, the others take over (**N+1**).

## The DC busbar
A vertical **copper busbar** runs along the back. Do the maths: I = P / U = 120,000 W / 50 V = **2,400 A**. At such high currents every micro-ohm counts: a resistance of just 0.05 mΩ already gives P = I² · R = 2,400² · 0.00005 Ω ≈ 290 W of losses. That is why the busbar is so thick and so short.

## Looking ahead
Future racks are expected to need several hundred kilowatts. Manufacturers are therefore developing concepts with **higher DC voltage** (e.g. 800 V). Higher voltage means lower current – you already know this principle from the substation.`,
    },
    facts: {
      de: [[`Rackleistung`, `≈ 120 kW`], [`Gleichspannung im Rack`, `≈ 50 V (48–54 V DC)`], [`Strom in der Rackschiene`, `≈ 2.400 A`], [`Einspeisung`, `mehrere Drehstromanschlüsse, Pfade A und B`], [`Trend`, `höhere DC-Spannung, z. B. 800 V`]],
      en: [[`Rack power`, `≈ 120 kW`], [`DC voltage in the rack`, `≈ 50 V (48–54 V DC)`], [`Current in the rack busbar`, `≈ 2,400 A`], [`Feed`, `several three-phase connections, paths A and B`], [`Trend`, `higher DC voltage, e.g. 800 V`]],
    },
    diagram: 'power2N',
    related: ['h2.gpuRack', 'h2.cdu', 'h1.busway', 'rack.pdu'],
  },

  // ---------------------------------------------------------------------------
  // Brandschutz und klassische Raumkühlung
  // ---------------------------------------------------------------------------
  'fire.gas': {
    title: { de: `Inertgas-Löschanlage`, en: `Inert gas extinguishing system` },
    subtitle: {
      de: `In diesen Flaschen stecken Stickstoff und Argon – genug, um einen Brand in der Halle zu ersticken.`,
      en: `These cylinders hold nitrogen and argon – enough to smother a fire in the hall.`,
    },
    body: {
      de: `Feuer braucht drei Dinge: **Brennstoff, Wärme und Sauerstoff** (Verbrennungsdreieck). Die **Inertgas-Löschanlage** nimmt dem Feuer den Sauerstoff. In den Stahlflaschen lagern Gase aus der Luft, z. B. **IG-55** (50 % Stickstoff, 50 % Argon) oder **IG-541** (Stickstoff, Argon und etwas CO₂). Der Druck beträgt **200 oder 300 bar**.

## So funktioniert die Löschung
- Die Brandmeldezentrale löst aus. Vorher warnen Hupen und Blitzleuchten (**Vorwarnzeit**).
- Das Gas strömt in **60–120 Sekunden** in den Raum.
- Der Sauerstoffanteil sinkt von 20,9 % auf etwa **12 %**. Rechne: Bei 40 % Inertgas bleiben 20,9 % · 0,6 ≈ 12,5 %.
- Das Feuer erstickt. Das Gas muss mindestens 10 Minuten im Raum bleiben (**Haltezeit**).

## Wie viel Gas?
Eine Halle mit etwa 7.000 m³ Luft braucht grob **3.500 m³ Inertgas**. Das sind weit über 100 Flaschen mit je 80 Litern. Über **Bereichsventile** versorgt eine Flaschenbatterie mehrere Räume.

## Vorteile und Sicherheit
Inertgas hinterlässt **keine Rückstände**, leitet keinen Strom und schadet weder Servern noch Klima. Weil so viel Gas einströmt, brauchen die Räume **Druckentlastungsklappen**. Sonst könnten Wände und Türen bersten. Personen müssen den Raum vor der Flutung verlassen.`,
      en: `Fire needs three things: **fuel, heat and oxygen** (fire triangle). The **inert gas extinguishing system** takes away the oxygen. The steel cylinders store gases from the air, e.g. **IG-55** (50% nitrogen, 50% argon) or **IG-541** (nitrogen, argon and some CO₂). The pressure is **200 or 300 bar**.

## How extinguishing works
- The fire alarm panel triggers. Before that, horns and flashing lights give a warning (**pre-warning time**).
- The gas flows into the room within **60–120 seconds**.
- The oxygen content drops from 20.9% to about **12%**. Calculate: with 40% inert gas, 20.9% · 0.6 ≈ 12.5% oxygen remains.
- The fire is smothered. The gas must stay in the room for at least 10 minutes (**hold time**).

## How much gas?
A hall with about 7,000 m³ of air needs roughly **3,500 m³ of inert gas**. That is well over 100 cylinders of 80 litres each. Via **selector valves**, one cylinder bank serves several rooms.

## Advantages and safety
Inert gas leaves **no residue**, does not conduct electricity and harms neither servers nor the climate. Because so much gas flows in, the rooms need **pressure relief dampers**. Otherwise walls and doors could burst. People must leave the room before the gas is released.`,
    },
    facts: {
      de: [[`Löschgas`, `IG-55 oder IG-541 (aus Luftbestandteilen)`], [`Speicherdruck`, `200 oder 300 bar`], [`Flutungszeit`, `≈ 60–120 s`], [`Sauerstoff nach Flutung`, `≈ 11–13 Vol.-%`], [`Regelwerke`, `z. B. VdS 2380, DIN EN 15004`]],
      en: [[`Extinguishing gas`, `IG-55 or IG-541 (from components of air)`], [`Storage pressure`, `200 or 300 bar`], [`Discharge time`, `≈ 60–120 s`], [`Oxygen after discharge`, `≈ 11–13% by volume`], [`Rules`, `e.g. VdS 2380, EN 15004`]],
    },
    related: ['fire.panel', 'h1.fire', 'el.battery'],
  },

  'fire.panel': {
    title: { de: `Brandmeldezentrale (BMZ)`, en: `Fire alarm control panel (BMZ)` },
    subtitle: {
      de: `Die BMZ wertet alle Melder aus, alarmiert die Feuerwehr und steuert die Löschanlage.`,
      en: `The fire alarm panel evaluates all detectors, alerts the fire brigade and controls the extinguishing system.`,
    },
    body: {
      de: `Die **Brandmeldezentrale** (BMZ) ist das Gehirn des Brandschutzes. Alle Melder des Gebäudes hängen an ihr – über Ringleitungen, damit ein Kabelbruch nicht ganze Bereiche lahmlegt.

## Welche Melder gibt es?
- **Ansaugrauchmelder** (RAS) in den Hallen: extrem früh, für Vorwarnungen
- **Mehrfachsensormelder** an der Decke: Sie kombinieren optische Rauchmessung und Wärme und lösen dadurch seltener Fehlalarm aus.
- **Handfeuermelder** (rote Druckknopfmelder) an den Fluchtwegen
- Melder in Doppelböden, Deckenhohlräumen und Batterieräumen

## Was die BMZ tut
- **Alarmieren**: Über eine **Übertragungseinrichtung** geht der Alarm direkt an die Leitstelle der Feuerwehr.
- **Steuern** (Brandfallsteuerung): Brandschutzklappen schließen, offen gehaltene Türen fallen zu, Lüftungsklappen nach außen schließen, die Löschsteuerung startet.
- **Anzeigen**: Am **Feuerwehr-Anzeigetableau** sieht die Feuerwehr sofort, welcher Melder ausgelöst hat. **Laufkarten** zeigen den Weg dorthin.

## Löschen nur mit Bestätigung
Die Löschanlage startet nur, wenn **zwei unabhängige Melder** einen Brand melden (Zweimelderabhängigkeit). So verhindert man teure Fehlauslösungen.

Grundlage sind die Normen **DIN 14675** und **DIN VDE 0833-2**. Die Anlage wird regelmäßig gewartet und von Sachverständigen geprüft.`,
      en: `The **fire alarm control panel** (German: BMZ) is the brain of fire protection. All detectors in the building are connected to it – via loop circuits, so that a broken cable does not disable entire areas.

## Which detectors are there?
- **Aspirating smoke detectors** (ASD) in the halls: extremely early, for early warnings
- **Multi-sensor detectors** on the ceiling: they combine optical smoke measurement and heat, which makes false alarms less likely.
- **Manual call points** (red push-button alarms) along the escape routes
- Detectors in raised floors, ceiling voids and battery rooms

## What the panel does
- **Alert**: via a **transmission device**, the alarm goes directly to the control centre of the fire brigade.
- **Control** (fire controls): fire dampers close, doors held open close automatically, vents to the outside close, the extinguishing control starts.
- **Display**: on the **fire brigade indicator panel**, firefighters immediately see which detector has triggered. **Route cards** show the way there.

## Extinguishing only with confirmation
The extinguishing system only starts when **two independent detectors** report a fire (two-detector dependency). This prevents expensive false discharges.

The basis is the German standards **DIN 14675** and **DIN VDE 0833-2**. The system is maintained regularly and inspected by experts.`,
    },
    facts: {
      de: [[`Aufgaben`, `Erkennen, Alarmieren, Steuern`], [`Melder`, `RAS, Mehrfachsensormelder, Handfeuermelder`], [`Weiterleitung`, `Übertragungseinrichtung → Feuerwehr-Leitstelle`], [`Löschfreigabe`, `Zweimelderabhängigkeit`], [`Normen`, `DIN 14675, DIN VDE 0833-2`]],
      en: [[`Tasks`, `detect, alert, control`], [`Detectors`, `ASD, multi-sensor, manual call points`], [`Transmission`, `transmission device → fire brigade control centre`], [`Extinguishing release`, `two-detector dependency`], [`Standards`, `DIN 14675, DIN VDE 0833-2`]],
    },
    related: ['fire.gas', 'h1.fire', 'ops.noc'],
  },

  'core.crac': {
    title: { de: `Umluftklimagerät mit Doppelboden (CRAC/CRAH)`, en: `Computer room air unit with raised floor (CRAC/CRAH)` },
    subtitle: {
      de: `So kühlte man Rechenzentren lange: Das Gerät bläst kalte Luft in den Doppelboden.`,
      en: `This is how data centers were cooled for a long time: the unit blows cold air into the raised floor.`,
    },
    body: {
      de: `Im Kernnetzraum siehst du die **klassische** Kühlung. Das große Gerät an der Wand ist ein **Umluftklimagerät**. Man unterscheidet zwei Bauarten:

- **CRAC** (Computer Room Air Conditioner): mit eigenem Kältekreis und Verdichter (Direktverdampfer).
- **CRAH** (Computer Room Air Handler): mit Kaltwasser-Register, nur Lüfter und Ventile, ohne eigenen Verdichter.

## Downflow: Luft nach unten
Das Gerät saugt oben warme Raumluft an. Es kühlt sie und bläst sie nach unten in den **Doppelboden** – einen 60–100 cm hohen Hohlraum unter den Bodenplatten. Dort entsteht ein leichter Überdruck. In den Kaltgängen liegen **Lochplatten**. Durch sie strömt die kalte Luft nach oben zu den Racks.

## Grenzen des Systems
- Kabel und Rohre im Doppelboden bremsen die Luft.
- Nah am Gerät strömt die Luft sehr schnell. Dort sinkt der statische Druck, und die Lochplatten liefern kaum Luft.
- Mehr als etwa **5–10 kW pro Rack** schafft ein Doppelboden kaum.

## Vergleich mit der Lüfterwand
In den Datenhallen bläst die **Lüfterwand** riesige Luftmengen direkt und langsam in die Gänge – ohne Doppelboden. Für 15 kW pro Rack und mehr ist das viel besser. Für einen kleinen Netzwerkraum mit wenig Last ist der Doppelboden aber praktisch: Kabel lassen sich darunter flexibel verlegen. Meist gibt es ein Gerät mehr als nötig (**N+1**).`,
      en: `In the core network room you see the **classic** way of cooling. The large unit at the wall is a **computer room air unit**. There are two types:

- **CRAC** (computer room air conditioner): with its own refrigeration circuit and compressor (direct expansion).
- **CRAH** (computer room air handler): with a chilled-water coil – only fans and valves, no compressor.

## Downflow: air goes down
The unit draws in warm room air at the top, cools it and blows it down into the **raised floor**, a 60–100 cm void under the floor tiles. There, a slight overpressure builds up. Through **perforated tiles** in the cold aisles, the cold air rises to the racks.

## Limits of the system
- Cables and pipes in the raised floor slow the air down.
- Close to the unit the air flows very fast. The static pressure drops, so nearby perforated tiles deliver hardly any air.
- A raised floor can hardly handle more than about **5–10 kW per rack**.

## Comparison with the fan wall
In the data halls, the **fan wall** blows huge amounts of air slowly into the aisles – without a raised floor. That suits 15 kW per rack and more much better. In a small network room, the raised floor is practical: cables can run flexibly underneath. Usually there is one spare unit (**N+1**).`,
    },
    facts: {
      de: [[`Bauarten`, `CRAC (mit Verdichter) / CRAH (Kaltwasser)`], [`Luftführung`, `Downflow in den Doppelboden`], [`Doppelboden`, `60–100 cm hoch, Platten 60 × 60 cm`], [`Grenze`, `≈ 5–10 kW pro Rack`], [`Redundanz`, `meist N+1`]],
      en: [[`Types`, `CRAC (with compressor) / CRAH (chilled water)`], [`Airflow`, `downflow into the raised floor`], [`Raised floor`, `60–100 cm high, tiles 60 × 60 cm`], [`Limit`, `≈ 5–10 kW per rack`], [`Redundancy`, `usually N+1`]],
    },
    diagram: 'airflow',
    related: ['core.raisedFloor', 'cool.fanWall', 'core.overview', 'h1.coldAisle'],
  },
};

// -----------------------------------------------------------------------------
// Tour-Stationen (DEV_GUIDE §11, Power/Cooling). Text ohne Markup (Fließtext).
// -----------------------------------------------------------------------------
const tour = {
  rackPower: {
    title: { de: `Strom am Rack`, en: `Power at the rack` },
    text: {
      de: `Du stehst an der Rückseite eines Racks in Halle 1. Hier endet die lange Stromkette, die im Umspannwerk beginnt. Links und rechts hängen senkrecht zwei Steckdosenleisten: die Rack-PDUs. PDU A ist orange, PDU B violett. Jeder Server hat zwei Netzteile – eines hängt an A, das andere an B. Fällt ein Pfad aus, läuft der Server über den anderen weiter.

Schau nach oben: Über der Reihe laufen die Stromschienen A und B. Ein Abgangskasten mit eigenem Schutzschalter versorgt jede PDU mit 400 V Drehstrom und 32 A. Das ergibt √3 · 400 V · 32 A ≈ 22 kVA. Ein Rack braucht hier bis zu 15 kW.

Merke dir die wichtigste Regel: Im Normalbetrieb darf jede PDU nur bis zur Hälfte ausgelastet sein. Nur dann kann die andere im Fehlerfall alles übernehmen.`,
      en: `You are standing at the back of a rack in Hall 1. This is where the long power chain ends that begins at the substation. Two vertical power strips hang on the left and right: the rack PDUs. PDU A is orange, PDU B is violet. Every server has two power supplies – one is connected to A, the other to B. If one path fails, the server keeps running on the other.

Look up: busways A and B run above the row. A tap-off box with its own circuit breaker feeds each PDU with 400 V three-phase power at 32 A. That gives √3 · 400 V · 32 A ≈ 22 kVA. A rack here needs up to 15 kW.

Remember the most important rule: in normal operation, each PDU may only be loaded up to half its capacity. Only then can the other one take over everything in the event of a fault.`,
    },
    task: {
      de: `Verfolge die beiden Netzkabel eines Servers: Welches Netzteil steckt in welcher PDU? Finde dann den Abgangskasten an der Stromschiene, der diese PDU versorgt.`,
      en: `Follow the two power cables of one server: which power supply is plugged into which PDU? Then find the tap-off box on the busway that feeds this PDU.`,
    },
  },

  hotAisle: {
    title: { de: `Im Warmgang`, en: `Inside the hot aisle` },
    text: {
      de: `Spürst du die Wärme? Du stehst im eingehausten Warmgang. Hier blasen die Server ihre Abluft aus – etwa 38 °C warm. Im Kaltgang auf der anderen Seite der Racks sind es nur rund 24 °C. Jeder Server erwärmt die Luft also um etwa 14 K.

Die Wände und Türen der Einhausung trennen warme und kalte Luft. Nach oben ist der Gang offen wie ein Kamin. Die warme Luft steigt bis unter die Decke in 5 m Höhe und strömt durch das Deckenplenum zu den Klimagalerien. Dort wird sie wieder abgekühlt.

Warum der Aufwand? Ohne Einhausung würde sich die Luft mischen. Server würden warme Abluft ansaugen, und die Kühlung müsste viel kälter und stärker arbeiten. So aber kommt sehr warme Luft zum Kühlregister. Das spart Energie und ermöglicht mehr freie Kühlung.`,
      en: `Can you feel the heat? You are standing in the contained hot aisle. This is where the servers blow out their exhaust air – about 38 °C warm. In the cold aisle on the other side of the racks it is only about 24 °C. So each server heats the air by about 14 K.

The walls and doors of the containment separate warm and cold air. Upwards, the aisle is open like a chimney. The warm air rises to the ceiling at a height of 5 m and flows through the ceiling plenum to the air galleries. There it is cooled down again.

Why all the effort? Without containment the air would mix. Servers would draw in warm exhaust air, and the cooling would have to work much colder and harder. Instead, very warm air reaches the cooling coil. This saves energy and allows more free cooling.`,
    },
    task: {
      de: `Schau nach oben: Wohin strömt die warme Luft? Finde die selbstschließenden Türen am Ende des Gangs und überlege, was passiert, wenn sie offen stehen bleiben.`,
      en: `Look up: where does the warm air flow? Find the self-closing doors at the end of the aisle and think about what happens if they are left open.`,
    },
  },

  fanWall: {
    title: { de: `Klimagalerie und Lüfterwand`, en: `Air gallery and fan wall` },
    text: {
      de: `Du stehst in der Klimagalerie neben der Halle – auf der warmen Rückluftseite. Von oben kommt die etwa 38 °C warme Luft aus dem Deckenplenum. Sie strömt durch Filter und das Kühlregister: einen großen Luft-Wasser-Wärmeübertrager, durch den 20 °C kaltes Wasser fließt. Hinter dem Register hat die Luft nur noch etwa 24 °C.

Dahinter sitzt die Lüfterwand. Viele EC-Ventilatoren drücken die kühle Luft langsam in die Kaltgänge der Halle. Beide Wände zusammen bewegen knapp eine Million Kubikmeter Luft pro Stunde.

Die Lüfter werden nach dem Differenzdruck geregelt: Im Kaltgang soll ein kleiner Überdruck herrschen. Dann bekommt jeder Server genug Luft. Weil die Leistung mit der dritten Potenz der Drehzahl steigt, laufen lieber viele Lüfter langsam als wenige schnell.`,
      en: `You are standing in the air gallery next to the hall – on the warm return-air side. The air, at about 38 °C, comes down from the ceiling plenum. It flows through filters and the cooling coil: a large air-to-water heat exchanger with 20 °C water flowing through it. Behind the coil, the air is only about 24 °C.

Behind that is the fan wall. Many EC fans push the cool air slowly into the cold aisles of the hall. Together, both walls move almost one million cubic metres of air per hour.

The fans are controlled by differential pressure: there should be a slight overpressure in the cold aisle. Then every server gets enough air. Because the power rises with the cube of the speed, it is better to run many fans slowly than a few fast.`,
    },
    task: {
      de: `Finde die blauen und roten Rohranschlüsse am Kühlregister: Welcher ist Vorlauf, welcher Rücklauf? Zähle die Lüfter in einer senkrechten Reihe und schätze, wie viele die ganze Wand hat.`,
      en: `Find the blue and red pipe connections on the cooling coil: which is supply, which is return? Count the fans in one vertical column and estimate how many the whole wall has.`,
    },
  },

  liquid: {
    title: { de: `Flüssigkeitskühlung in der KI-Halle`, en: `Liquid cooling in the AI hall` },
    text: {
      de: `Willkommen in Halle 2. Ein GPU-Rack braucht hier rund 120 kW – achtmal so viel wie ein Rack in Halle 1. Mit Luft allein ist das nicht zu kühlen. Wasser kann pro Liter etwa 3.500-mal mehr Wärme aufnehmen als Luft.

Die CDU (Coolant Distribution Unit) trennt zwei Kreise: Das Gebäudewasser kommt mit etwa 30–32 °C an. Über einen Wärmeübertrager kühlt es den sauberen Technikkreis, der zu den Racks führt (cyan hin, magenta zurück). Im Rack verteilen Manifolds das Kühlmittel auf die Einschübe. Dort sitzen Kühlplatten direkt auf den Chips. Tropffreie Schnellkupplungen erlauben den Tausch im laufenden Betrieb.

Das Kühlmittel kommt mit etwa 45 °C zurück. Das ist warm genug, um damit über Wärmepumpen Wohnungen zu heizen. Den Rest der Wärme, etwa 10–20 %, führen weiterhin die Lüfterwände ab.`,
      en: `Welcome to Hall 2. A GPU rack here needs about 120 kW – eight times as much as a rack in Hall 1. Air alone cannot cool that. Per litre, water can absorb about 3,500 times more heat than air.

The CDU (coolant distribution unit) separates two loops: the facility water arrives at about 30–32 °C. Through a heat exchanger it cools the clean technology loop that leads to the racks (cyan out, magenta back). Inside the rack, manifolds distribute the coolant to the trays. There, cold plates sit directly on the chips. Drip-free quick disconnects allow trays to be swapped during operation.

The coolant returns at about 45 °C. That is warm enough to heat homes via heat pumps. The rest of the heat, about 10–20%, is still removed by the fan walls.`,
    },
    task: {
      de: `Verfolge die cyan- und magentafarbenen Leitungen von der CDU bis zum Rack. Finde im aufgeschnittenen Einschub die Kühlplatten: Auf welchen Bauteilen sitzen sie?`,
      en: `Follow the cyan and magenta lines from the CDU to the rack. In the cut-open tray, find the cold plates: which components do they sit on?`,
    },
  },

  electrical: {
    title: { de: `Im Elektroraum`, en: `In the electrical room` },
    text: {
      de: `Du bist im Elektroraum A1. Er versorgt den orangen Pfad A der Halle 1. Der Strom kommt vom Trafo draußen an der Nordwand durch die Wand in die NSHV, die Niederspannungs-Hauptverteilung. Große Leistungsschalter verteilen hier Ströme von mehreren tausend Ampere.

Von der NSHV fließt der Strom in die USV. Sie arbeitet als Doppelwandler: Gleichrichter, Gleichstrom-Zwischenkreis mit Batterien, Wechselrichter. Die Last hängt immer am Wechselrichter. Fällt das Netz aus, liefern die Lithium-Ionen-Batterien sofort weiter – für 5 bis 10 Minuten.

Hinter der USV verteilt die Ausgangsverteilung den gesicherten Strom auf die Stromschienen der Halle. Zähler messen hier die IT-Energie für den PUE. Nebenan liegt Elektroraum B1 für Pfad B – ein vollständiges Spiegelbild. Das ist 2N.`,
      en: `You are in electrical room A1. It supplies the orange path A of Hall 1. Power comes from the transformer outside at the north wall, through the wall into the main low-voltage switchboard (NSHV). Large circuit breakers distribute currents of several thousand amperes here.

From the switchboard, the power flows into the UPS. It works as a double converter: rectifier, DC link with batteries, inverter. The load is always connected to the inverter. If the grid fails, the lithium-ion batteries keep supplying power immediately – for 5 to 10 minutes.

After the UPS, the output distribution sends the secured power to the busways in the hall. Meters here measure the IT energy for the PUE. Next door is electrical room B1 for path B – a complete mirror image. That is 2N.`,
    },
    task: {
      de: `Folge dem Weg des Stroms durch den Raum: Trafo-Einspeisung → NSHV → USV → Batterien → Ausgangsverteilung. Finde die Batterieschränke: Warum stehen sie in einem eigenen, abgetrennten Bereich?`,
      en: `Follow the path of the power through the room: transformer feed → switchboard → UPS → batteries → output distribution. Find the battery cabinets: why are they in a separate, partitioned area?`,
    },
  },

  generators: {
    title: { de: `Notstrom – Simulation Netzausfall`, en: `Emergency power – grid failure simulation` },
    text: {
      de: `Vor dir stehen die Netzersatzanlagen: acht Container mit Dieselaggregaten, je rund 3 MW, zwei pro Elektroraum. Jetzt simulieren wir einen Netzausfall – achte auf die Anzeigen.

Das Netz fällt aus. Im selben Augenblick liefern die USV-Batterien weiter, die Server merken nichts. Die Steuerung erkennt den Ausfall und startet die Motoren. Nach 10 bis 15 Sekunden liefern sie stabile Spannung und Frequenz. Die automatische Netzumschaltung (ATS) legt die Elektroräume auf die Generatoren um, und die Last wird schrittweise aufgeschaltet. Jetzt laden die Generatoren auch die Batterien wieder auf.

Kehrt das Netz zurück, wartet die Steuerung, bis es einige Minuten stabil ist. Dann schaltet sie zurück. Die Motoren laufen noch kurz ohne Last nach, um abzukühlen, und stoppen. Der Kraftstoff vor Ort reicht für mindestens 48 Stunden Volllast.`,
      en: `In front of you are the standby generators: eight containers with diesel gensets of about 3 MW each, two per electrical room. Now we simulate a grid failure – watch the displays.

The grid fails. At the same instant the UPS batteries take over, and the servers notice nothing. The controller detects the failure and starts the engines. After 10 to 15 seconds they deliver stable voltage and frequency. The automatic transfer switch (ATS) moves the electrical rooms over to the generators, and the load is applied step by step. Now the generators also recharge the batteries.

When the grid returns, the controller waits until it has been stable for several minutes. Then it switches back. The engines run on briefly without load to cool down, and then stop. The fuel on site lasts for at least 48 hours at full load.`,
    },
    task: {
      de: `Beobachte während der Simulation den Ladestand der Batterien: Wie weit sinkt er, bevor die Generatoren übernehmen? Zähle die Sekunden vom Netzausfall bis zum Lauf der Generatoren.`,
      en: `During the simulation, watch the battery charge level: how far does it drop before the generators take over? Count the seconds from the grid failure until the generators are running.`,
    },
  },

  grid: {
    title: { de: `Vom Hochspannungsnetz zum Trafo`, en: `From the high-voltage grid to the transformer` },
    text: {
      de: `Hier beginnt die Stromversorgung des Rechenzentrums. Zwei voneinander unabhängige 110-kV-Leitungen führen zum Umspannwerk auf dem Gelände. Dort setzen große Transformatoren die Spannung auf 20 kV herab. Fällt eine Leitung oder ein Trafo aus, übernimmt der andere.

Warum so hohe Spannungen? Die Leistung ist P = √3 · U · I · cos φ. Bei hoher Spannung fließt für dieselbe Leistung nur ein kleiner Strom. Die Verluste in den Leitungen steigen aber mit dem Quadrat des Stroms. Also gilt: hohe Spannung für lange Wege, niedrige Spannung erst kurz vor dem Verbraucher.

Die 20 kV laufen über die Mittelspannungsanlage zu den Transformatoren an der Nordwand. Jeder Elektroraum hat seinen eigenen Trafo. Er macht aus 20 kV die 400 V, mit denen die Technik arbeitet. Auf der Niederspannungsseite fließen dabei mehrere tausend Ampere.`,
      en: `This is where the power supply of the data center begins. Two independent 110 kV lines lead to the substation on the site. There, large transformers step the voltage down to 20 kV. If one line or one transformer fails, the other takes over.

Why such high voltages? Power is P = √3 · U · I · cos φ. At high voltage, only a small current flows for the same power. But line losses rise with the square of the current. So the rule is: high voltage for long distances, low voltage only just before the consumer.

The 20 kV runs via the medium-voltage switchgear to the transformers at the north wall. Each electrical room has its own transformer. It turns 20 kV into the 400 V that the equipment works with. On the low-voltage side, several thousand amperes flow.`,
    },
    task: {
      de: `Ordne die Transformatoren an der Nordwand den Elektroräumen A1, B1, A2 und B2 zu. Rechne: Welcher Strom fließt auf der 400-V-Seite eines 3,15-MVA-Trafos? (Tipp: I = S / (√3 · U))`,
      en: `Match the transformers at the north wall to electrical rooms A1, B1, A2 and B2. Calculate: what current flows on the 400 V side of a 3.15 MVA transformer? (Hint: I = S / (√3 · U))`,
    },
  },

  chiller: {
    title: { de: `In der Kältezentrale`, en: `In the chiller plant` },
    text: {
      de: `Du stehst in der Kältezentrale. Hier laufen die Wasserkreisläufe des Gebäudes zusammen. Das warme Rücklaufwasser aus den Hallen kommt mit etwa 30 °C an und soll wieder auf 20 °C abgekühlt werden.

Die großen Geräte sind Kaltwassersätze, also Kältemaschinen. Sie arbeiten wie ein Kühlschrank: Im Verdampfer nimmt ein Kältemittel Wärme aus dem Wasser auf. Der Verdichter erhöht Druck und Temperatur. Im Verflüssiger gibt das Kältemittel die Wärme an den Glykolkreis zu den Rückkühlern ab, und das Expansionsventil senkt den Druck wieder.

Die Leistungszahl COP zeigt die Effizienz: Aus 1 kW Strom werden etwa 5 bis 8 kW Kälte. Noch besser ist es, wenn die Kältemaschinen ganz aus bleiben. Dann kühlen die Plattenwärmeübertrager frei mit kalter Außenluft. Pumpen (N+1) und Pufferspeicher sorgen dafür, dass das Wasser nie stillsteht.`,
      en: `You are standing in the chiller plant. The water loops of the building come together here. The warm return water from the halls arrives at about 30 °C and has to be cooled back down to 20 °C.

The large machines are chillers. They work like a refrigerator: in the evaporator, a refrigerant absorbs heat from the water. The compressor raises pressure and temperature. In the condenser, the refrigerant releases the heat to the glycol loop leading to the dry coolers, and the expansion valve lowers the pressure again.

The coefficient of performance (COP) shows the efficiency: 1 kW of electricity produces about 5 to 8 kW of cooling. It is even better when the chillers stay off completely. Then the plate heat exchangers cool for free with cold outside air. Pumps (N+1) and buffer tanks make sure that the water never stops.`,
    },
    task: {
      de: `Finde an einer Kältemaschine Verdichter, Verdampfer und Verflüssiger. Suche dann die Plattenwärmeübertrager für die freie Kühlung und die Pumpengruppe: Wie viele Pumpen laufen, wie viele sind Reserve?`,
      en: `On a chiller, find the compressor, the evaporator and the condenser. Then look for the plate heat exchangers for free cooling and the pump group: how many pumps are running, and how many are on standby?`,
    },
  },

  freeCooling: {
    title: { de: `Rückkühler und freie Kühlung`, en: `Dry coolers and free cooling` },
    text: {
      de: `Hier draußen verlässt die Wärme das Rechenzentrum. Im Kühlhof stehen 12 Rückkühler. Durch ihre Lamellenregister fließt ein Wasser-Glykol-Gemisch, große Ventilatoren saugen Außenluft hindurch. Das Glykol schützt im Winter vor Frost.

Ist die Außenluft kühl genug, etwa unter 12 bis 14 °C, reicht das allein: Über einen Wärmeübertrager kühlt das Glykol das Kaltwasser auf 20 °C, und die Kältemaschinen bleiben aus. Das nennt man freie Kühlung. In Deutschland ist sie an den meisten Stunden des Jahres ganz oder teilweise möglich – ein großer Grund für den guten PUE.

An heißen Sommertagen hilft die adiabatische Kühlung: Wasser verdunstet vor den Registern und kühlt die angesaugte Luft um mehrere Grad. Das kostet allerdings Wasser. Die Kennzahl dafür ist die WUE, der Wasserverbrauch in Litern pro Kilowattstunde IT-Energie.`,
      en: `Out here, the heat leaves the data center. The cooling yard holds 12 dry coolers. A water-glycol mixture flows through their finned coils, and large fans draw outside air through them. The glycol protects against frost in winter.

If the outside air is cool enough, roughly below 12 to 14 °C, that alone is sufficient: via a heat exchanger, the glycol cools the chilled water to 20 °C, and the chillers stay off. This is called free cooling. In Germany it is possible, fully or partly, during most hours of the year – a major reason for the good PUE.

On hot summer days, adiabatic cooling helps: water evaporates in front of the coils and cools the incoming air by several degrees. However, this costs water. The key figure for this is WUE, the water consumption in litres per kilowatt-hour of IT energy.`,
    },
    task: {
      de: `Zähle die Ventilatoren auf einem Rückkühler. Lies in der Telemetrie oder auf einer Anzeige die Außentemperatur ab: Kann die Anlage gerade vollständig frei kühlen?`,
      en: `Count the fans on one dry cooler. Read the outside temperature from the telemetry or a display: can the plant cool completely for free right now?`,
    },
  },

  heatReuse: {
    title: { de: `Abwärme nutzen – PUE, WUE, ERF`, en: `Reusing waste heat – PUE, WUE, ERF` },
    text: {
      de: `Hier wird aus Abwärme Heizwärme. Wärmepumpen heben das 30 bis 45 °C warme Wasser aus den Hallen auf 70 bis 90 °C und speisen es ins Fernwärmenetz der Stadt.

Drei Kennzahlen bewerten ein Rechenzentrum. Der PUE ist die Gesamtenergie geteilt durch die IT-Energie, hier etwa 1,17. Die WUE ist der Wasserverbrauch pro Kilowattstunde IT-Energie. Der ERF zeigt, welcher Anteil der Energie weitergenutzt wird.

Das Energieeffizienzgesetz (EnEfG, Fassung 2023) verlangt: Neue Rechenzentren mit Betriebsbeginn ab Juli 2026 erreichen einen PUE von höchstens 1,2 und nutzen mindestens 10 % ihrer Energie weiter, bei Start ab 2027 15 %, ab 2028 20 %. Bestehende Rechenzentren müssen ab Juli 2027 einen PUE von 1,5 und ab Juli 2030 von 1,3 einhalten. Strom muss bilanziell zur Hälfte, ab 2027 ganz erneuerbar sein. Eine Gesetzesänderung wird 2026 beraten – prüfe den aktuellen Stand.`,
      en: `Here, waste heat becomes heating. Heat pumps raise the 30 to 45 °C water from the halls to 70 to 90 °C and feed it into the district heating network of the city.

Three key figures rate a data center. PUE is total energy divided by IT energy, here about 1.17. WUE is the water use per kilowatt-hour of IT energy. ERF shows what share of the energy is reused.

The German Energy Efficiency Act (EnEfG, 2023 version) requires: new data centers starting operation from July 2026 reach a PUE of at most 1.2 and reuse at least 10% of their energy, 15% if they start from 2027 and 20% from 2028. Existing data centers must meet a PUE of 1.5 from July 2027 and 1.3 from July 2030. Electricity must be half renewable on balance, fully renewable from 2027. An amendment is being debated in 2026 – check the current status.`,
    },
    task: {
      de: `Rechne: Ein Rechenzentrum verbraucht im Jahr 117 GWh, davon 100 GWh für die IT, und liefert 15 GWh Wärme ins Fernwärmenetz. Wie groß sind PUE und ERF? Erfüllt es die Vorgaben für ein neues Rechenzentrum mit Betriebsbeginn 2026?`,
      en: `Calculate: a data center uses 117 GWh per year, 100 GWh of it for IT, and supplies 15 GWh of heat to the district heating network. What are its PUE and ERF? Does it meet the requirements for a new data center starting operation in 2026?`,
    },
  },

  fire: {
    title: { de: `Brandschutz`, en: `Fire protection` },
    text: {
      de: `Du stehst in der Löschgaszentrale. Die vielen Stahlflaschen enthalten Inertgas – Stickstoff und Argon, gespeichert mit 200 bis 300 bar.

So läuft ein Brandfall ab: Die Ansaugrauchmelder in den Hallen saugen ständig Luft an und erkennen kleinste Rauchmengen. Zuerst gibt es eine Vorwarnung an die Leitwarte. Bestätigt ein zweiter, unabhängiger Melder den Brand, löst die Brandmeldezentrale (BMZ) aus. Sie alarmiert die Feuerwehr, schließt Klappen und Türen und startet die Löschsteuerung. Hupen und Blitzleuchten warnen: Jetzt müssen alle den Raum verlassen.

Nach der Vorwarnzeit strömt das Gas in ein bis zwei Minuten in den Raum. Der Sauerstoffanteil sinkt von 20,9 % auf etwa 12 % – das Feuer erstickt. Die Server bleiben unbeschädigt. Druckentlastungsklappen verhindern, dass der Überdruck Wände beschädigt.`,
      en: `You are standing in the fire suppression room. The many steel cylinders contain inert gas – nitrogen and argon, stored at 200 to 300 bar.

This is what happens in a fire: the aspirating smoke detectors in the halls constantly draw in air and detect the tiniest amounts of smoke. First, an early warning goes to the control room. If a second, independent detector confirms the fire, the fire alarm panel (BMZ) triggers. It alerts the fire brigade, closes dampers and doors and starts the extinguishing control. Horns and flashing lights warn: now everyone must leave the room.

After the pre-warning time, the gas flows into the room within one to two minutes. The oxygen content drops from 20.9% to about 12% – the fire is smothered. The servers remain undamaged. Pressure relief dampers prevent the overpressure from damaging the walls.`,
    },
    task: {
      de: `Zähle die Flaschen in einer Reihe und schätze die Gesamtzahl. Warum musst du den Raum verlassen, bevor das Gas einströmt?`,
      en: `Count the cylinders in one row and estimate the total number. Why must you leave the room before the gas flows in?`,
    },
  },
};

// -----------------------------------------------------------------------------
// Quiz (10 Fragen, je 4 Antworten, correct = Index 0–3)
// -----------------------------------------------------------------------------
const quiz = [
  {
    id: 'pwr1',
    q: { de: `Was bedeutet „2N“ bei der Stromversorgung eines Rechenzentrums?`, en: `What does "2N" mean for the power supply of a data center?` },
    options: {
      de: [`Jeder Server braucht zwei Netzwerkkarten.`, `Es gibt genau eine Reservekomponente mehr als benötigt.`, `Die gesamte Versorgung ist zweimal unabhängig vorhanden; jeder Pfad trägt allein die volle Last.`, `Die Spannung wird verdoppelt, um Verluste zu senken.`],
      en: [`Every server needs two network cards.`, `There is exactly one spare component more than needed.`, `The entire supply exists twice and independently; each path alone carries the full load.`, `The voltage is doubled to reduce losses.`],
    },
    correct: 2,
    explain: {
      de: `N steht für den Bedarf. 2N heißt: zwei komplette, getrennte Pfade (hier A orange, B violett) – vom Trafo bis zur Rack-PDU. Fällt ein ganzer Pfad aus, trägt der andere alles. „Eine Reserve mehr“ beschreibt dagegen N+1.`,
      en: `N stands for the need. 2N means two complete, separate paths (here A orange, B violet) – from the transformer to the rack PDU. If an entire path fails, the other carries everything. "One spare more" describes N+1 instead.`,
    },
  },
  {
    id: 'pwr2',
    q: { de: `Wie arbeitet eine Online-USV nach dem Doppelwandler-Prinzip im Normalbetrieb?`, en: `How does an online double-conversion UPS work in normal operation?` },
    options: {
      de: [`Sie wandelt Wechselstrom in Gleichstrom und zurück; die Last hängt immer am Wechselrichter.`, `Sie ist ausgeschaltet und startet erst bei einem Netzausfall.`, `Sie wandelt 20 kV in 400 V um.`, `Sie lädt nur die Starterbatterien der Dieselmotoren.`],
      en: [`It converts AC to DC and back; the load is always connected to the inverter.`, `It is switched off and only starts when the grid fails.`, `It converts 20 kV into 400 V.`, `It only charges the starter batteries of the diesel engines.`],
    },
    correct: 0,
    explain: {
      de: `Gleichrichter → Gleichstrom-Zwischenkreis mit Batterien → Wechselrichter. Weil die Last ständig am Wechselrichter hängt, gibt es bei Netzausfall keine Umschaltzeit. Der Preis dafür: rund 3–4 % Verluste.`,
      en: `Rectifier → DC link with batteries → inverter. Because the load is always connected to the inverter, there is no transfer time when the grid fails. The price for this: about 3–4% losses.`,
    },
  },
  {
    id: 'pwr3',
    q: { de: `Das öffentliche Netz fällt aus. Was versorgt die Server in den ersten Sekunden?`, en: `The public grid fails. What supplies the servers during the first seconds?` },
    options: {
      de: [`Die Dieselaggregate – sie laufen in Millisekunden an.`, `Die Batterien der USV, bis die Generatoren nach etwa 10–15 s übernehmen.`, `Die Rückkühler im Kühlhof.`, `Niemand – die Server fahren kurz herunter und starten neu.`],
      en: [`The diesel gensets – they start within milliseconds.`, `The UPS batteries, until the generators take over after about 10–15 s.`, `The dry coolers in the cooling yard.`, `Nothing – the servers shut down briefly and restart.`],
    },
    correct: 1,
    explain: {
      de: `Die USV-Batterien liefern sofort und ohne Unterbrechung. Die Aggregate brauchen etwa 10–15 s bis zur stabilen Spannung, dann schaltet die ATS um. Die Batterie-Autonomie von 5–10 min gibt reichlich Reserve.`,
      en: `The UPS batteries deliver immediately and without interruption. The gensets need about 10–15 s to reach stable voltage, then the ATS transfers. The battery autonomy of 5–10 min gives plenty of reserve.`,
    },
  },
  {
    id: 'pwr4',
    q: { de: `Ein Rechenzentrum verbraucht im Jahr 117 GWh. Davon entfallen 100 GWh auf die IT. Wie groß ist der PUE?`, en: `A data center uses 117 GWh per year, of which 100 GWh are used by the IT. What is its PUE?` },
    options: {
      de: [`0,85`, `1,00`, `17`, `1,17`],
      en: [`0.85`, `1.00`, `17`, `1.17`],
    },
    correct: 3,
    explain: {
      de: `PUE = Gesamtenergie / IT-Energie = 117 GWh / 100 GWh = 1,17. Die 17 GWh Differenz gehen an Kühlung, USV-Verluste, Licht usw. Ein PUE von 1,0 wäre das (unerreichbare) Ideal.`,
      en: `PUE = total energy / IT energy = 117 GWh / 100 GWh = 1.17. The difference of 17 GWh goes to cooling, UPS losses, lighting, etc. A PUE of 1.0 would be the (unattainable) ideal.`,
    },
  },
  {
    id: 'pwr5',
    q: { de: `Wann kann die Anlage „frei kühlen“?`, en: `When can the plant use "free cooling"?` },
    options: {
      de: [`Nur wenn alle Kältemaschinen gleichzeitig laufen.`, `Wenn es draußen wärmer als 35 °C ist.`, `Wenn die Außenluft kalt genug ist, um das Wasser über Rückkühler und Wärmeübertrager ohne Verdichter abzukühlen.`, `Wenn die Server ausgeschaltet sind.`],
      en: [`Only when all chillers are running at the same time.`, `When it is warmer than 35 °C outside.`, `When the outside air is cold enough to cool the water via dry coolers and heat exchangers without a compressor.`, `When the servers are switched off.`],
    },
    correct: 2,
    explain: {
      de: `Wärme fließt von selbst nur von warm nach kalt. Ist die Außenluft deutlich kälter als das Kaltwasser (hier ≈ 20 °C), reicht ein Wärmeübertrager. Das relativ warme Kaltwasser macht freie Kühlung an den meisten Stunden des Jahres möglich.`,
      en: `Heat only flows by itself from warm to cold. If the outside air is clearly colder than the chilled water (here ≈ 20 °C), a heat exchanger is enough. The relatively warm chilled water makes free cooling possible during most hours of the year.`,
    },
  },
  {
    id: 'pwr6',
    q: { de: `Warum wird der Warmgang eingehaust?`, en: `Why is the hot aisle contained?` },
    options: {
      de: [`Damit sich kalte und warme Luft nicht mischen – das Kühlregister bekommt wärmere Luft und arbeitet effizienter.`, `Damit es im Warmgang leiser wird.`, `Damit die Luftfeuchte steigt.`, `Damit die Server mehr Strom bekommen.`],
      en: [`So that cold and warm air do not mix – the cooling coil receives warmer air and works more efficiently.`, `So that the hot aisle becomes quieter.`, `So that the humidity rises.`, `So that the servers get more power.`],
    },
    correct: 0,
    explain: {
      de: `Ohne Einhausung würden Server teils warme Abluft ansaugen (Rezirkulation). Mit Einhausung bleibt die Zuluft kühl und die Rückluft heiß (≈ 38 °C). Das erhöht die Wärmeabfuhr pro Kubikmeter Luft und ermöglicht mehr freie Kühlung.`,
      en: `Without containment, some servers would draw in warm exhaust air (recirculation). With containment, the supply air stays cool and the return air hot (≈ 38 °C). This increases the heat removed per cubic metre of air and allows more free cooling.`,
    },
  },
  {
    id: 'pwr7',
    q: { de: `Warum werden KI-Racks mit rund 120 kW mit Flüssigkeit gekühlt?`, en: `Why are AI racks with about 120 kW cooled with liquid?` },
    options: {
      de: [`Weil Luft elektrischen Strom leitet.`, `Weil Flüssigkeitskühlung keine Pumpen braucht.`, `Weil Wasser kälter als 0 °C sein kann.`, `Weil Wasser pro Volumen rund 3.500-mal mehr Wärme aufnehmen kann als Luft.`],
      en: [`Because air conducts electricity.`, `Because liquid cooling needs no pumps.`, `Because water can be colder than 0 °C.`, `Because, per volume, water can absorb about 3,500 times more heat than air.`],
    },
    correct: 3,
    explain: {
      de: `Die volumenbezogene Wärmekapazität von Wasser (≈ 4.180 kJ/(m³·K)) ist rund 3.500-mal größer als die von Luft (≈ 1,2 kJ/(m³·K)). So lassen sich 120 kW mit etwa 170 l/min abführen – mit Luft wären riesige Luftmengen nötig.`,
      en: `The volumetric heat capacity of water (≈ 4,180 kJ/(m³·K)) is about 3,500 times greater than that of air (≈ 1.2 kJ/(m³·K)). So 120 kW can be removed with about 170 l/min – with air, huge volumes would be needed.`,
    },
  },
  {
    id: 'pwr8',
    q: { de: `Welche Vorgaben macht das Energieeffizienzgesetz (EnEfG, Fassung 2023) neuen Rechenzentren mit Betriebsbeginn ab 1. Juli 2026?`, en: `Which requirements does the German Energy Efficiency Act (EnEfG, 2023 version) set for new data centers starting operation from 1 July 2026?` },
    options: {
      de: [`PUE höchstens 1,2 und mindestens 10 % wiederverwendete Energie (ERF)`, `PUE höchstens 2,0 und keine weiteren Vorgaben`, `Ein Verbot von Dieselaggregaten`, `Flüssigkeitskühlung für alle Racks`],
      en: [`PUE of at most 1.2 and at least 10% reused energy (ERF)`, `PUE of at most 2.0 and no further requirements`, `A ban on diesel gensets`, `Liquid cooling for all racks`],
    },
    correct: 0,
    explain: {
      de: `Der PUE ≤ 1,2 ist im Jahresmittel spätestens zwei Jahre nach Inbetriebnahme zu erreichen. Der ERF steigt mit dem Startjahr: 10 % (2026), 15 % (2027), 20 % (2028). Eine 2026 beratene Gesetzesänderung könnte Fristen ändern – prüfe den aktuellen Stand.`,
      en: `The PUE ≤ 1.2 must be reached as an annual average no later than two years after commissioning. The ERF rises with the start year: 10% (2026), 15% (2027), 20% (2028). An amendment debated in 2026 could change deadlines – check the current status.`,
    },
  },
  {
    id: 'pwr9',
    q: { de: `Wie löscht eine Inertgas-Löschanlage einen Brand?`, en: `How does an inert gas extinguishing system put out a fire?` },
    options: {
      de: [`Sie sprüht Wassernebel und kühlt das Feuer.`, `Sie bindet den Rauch mit Chemikalien.`, `Sie senkt den Sauerstoffanteil von 20,9 % auf etwa 12 %, sodass das Feuer erstickt.`, `Sie saugt die gesamte Luft ab und erzeugt ein Vakuum.`],
      en: [`It sprays water mist and cools the fire.`, `It binds the smoke with chemicals.`, `It lowers the oxygen content from 20.9% to about 12%, so the fire is smothered.`, `It extracts all the air and creates a vacuum.`],
    },
    correct: 2,
    explain: {
      de: `Stickstoff und Argon verdrängen einen Teil der Luft. Bei rund 12 % Sauerstoff können die meisten Stoffe nicht mehr brennen. Das Gas hinterlässt keine Rückstände, die IT bleibt unbeschädigt. Menschen müssen den Raum vor der Flutung verlassen.`,
      en: `Nitrogen and argon displace part of the air. At about 12% oxygen, most materials can no longer burn. The gas leaves no residue, and the IT remains undamaged. People must leave the room before the gas is released.`,
    },
  },
  {
    id: 'pwr10',
    q: { de: `Ein Transformator hat 3,15 MVA. Welcher Strom fließt bei Volllast auf der 400-V-Seite (Drehstrom)?`, en: `A transformer is rated at 3.15 MVA. What current flows on the 400 V side at full load (three-phase)?` },
    options: {
      de: [`rund 455 A`, `rund 4.550 A`, `rund 7.880 A`, `rund 45.500 A`],
      en: [`about 455 A`, `about 4,550 A`, `about 7,880 A`, `about 45,500 A`],
    },
    correct: 1,
    explain: {
      de: `I = S / (√3 · U) = 3.150.000 VA / (1,732 · 400 V) ≈ 4.547 A. Wer den Faktor √3 vergisst, kommt auf falsche 7.875 A. Solche Ströme erklären, warum der Trafo direkt neben dem Elektroraum steht.`,
      en: `I = S / (√3 · U) = 3,150,000 VA / (1.732 · 400 V) ≈ 4,547 A. Anyone who forgets the factor √3 ends up with a wrong 7,875 A. Currents like these explain why the transformer stands right next to the electrical room.`,
    },
  },
];

// -----------------------------------------------------------------------------
// Glossar (Energie, Kühlung, Brandschutz, Nachhaltigkeit)
// -----------------------------------------------------------------------------
const glossary = {
  'USV': {
    term: { de: `USV (unterbrechungsfreie Stromversorgung)`, en: `UPS (uninterruptible power supply)` },
    def: {
      de: `Anlage, die Verbraucher bei Netzausfällen und Netzstörungen ohne Unterbrechung weiterversorgt. Die Energie kommt aus Batterien. Im Rechenzentrum überbrückt die USV die Zeit, bis die Netzersatzanlage läuft (hier 5–10 Minuten Autonomie).`,
      en: `System that keeps supplying loads without interruption during grid failures and disturbances. The energy comes from batteries. In a data center, the UPS bridges the time until the standby generators are running (here 5–10 minutes of autonomy).`,
    },
  },
  'Doppelwandler': {
    term: { de: `Doppelwandler (Online-USV)`, en: `Double conversion (online UPS)` },
    def: {
      de: `USV-Prinzip nach IEC 62040-3, Klasse VFI: Der Strom wird ständig gleichgerichtet und wieder wechselgerichtet. Die Last hängt immer am Wechselrichter, deshalb gibt es bei Netzausfall keine Umschaltzeit. Wirkungsgrad etwa 96–97 %.`,
      en: `UPS principle according to IEC 62040-3, class VFI: the power is constantly rectified and inverted again. The load is always connected to the inverter, so there is no transfer time when the grid fails. Efficiency about 96–97%.`,
    },
  },
  'NEA': {
    term: { de: `NEA (Netzersatzanlage)`, en: `Standby generator (NEA)` },
    def: {
      de: `Stromerzeuger – meist ein Dieselmotor mit Synchrongenerator –, der bei längerem Netzausfall die Versorgung übernimmt. Im Rechenzentrum ist er nach etwa 10–15 Sekunden bereit.`,
      en: `Power generator – usually a diesel engine with a synchronous generator – that takes over the supply during longer grid failures. In a data center it is ready after about 10–15 seconds.`,
    },
  },
  'ATS': {
    term: { de: `ATS (automatische Netzumschaltung)`, en: `ATS (automatic transfer switch)` },
    def: {
      de: `Schalteinrichtung, die bei Netzausfall automatisch vom Netz auf die Generatoren umschaltet und nach Netzwiederkehr zurückschaltet. Verriegelungen verhindern ein ungewolltes Zusammenschalten.`,
      en: `Switching equipment that automatically transfers from the grid to the generators when the grid fails and transfers back once the grid has returned. Interlocks prevent unintended paralleling.`,
    },
  },
  'NSHV': {
    term: { de: `NSHV (Niederspannungs-Hauptverteilung)`, en: `Main LV switchboard (NSHV)` },
    def: {
      de: `Zentrale Verteilung für 400/230 V direkt hinter dem Transformator. Offene Leistungsschalter verteilen hier Ströme von mehreren tausend Ampere.`,
      en: `Central distribution for 400/230 V directly downstream of the transformer. Air circuit breakers distribute currents of several thousand amperes here.`,
    },
  },
  'Mittelspannung': {
    term: { de: `Mittelspannung`, en: `Medium voltage` },
    def: {
      de: `Spannungsebene zwischen Niederspannung (bis 1 kV) und Hochspannung (z. B. 110 kV). In Deutschland meist 10, 20 oder 30 kV. Hier: 20 kV vom Umspannwerk zu den Transformatoren.`,
      en: `Voltage level between low voltage (up to 1 kV) and high voltage (e.g. 110 kV). In Germany usually 10, 20 or 30 kV. Here: 20 kV from the substation to the transformers.`,
    },
  },
  'Transformator': {
    term: { de: `Transformator (Trafo)`, en: `Transformer` },
    def: {
      de: `Wandelt Wechselspannung über zwei magnetisch gekoppelte Wicklungen um. Das Verhältnis der Windungszahlen bestimmt das Spannungsverhältnis. Hier: 110/20 kV im Umspannwerk und 20/0,4 kV an der Nordwand.`,
      en: `Converts AC voltage via two magnetically coupled windings. The turns ratio determines the voltage ratio. Here: 110/20 kV in the substation and 20/0.4 kV at the north wall.`,
    },
  },
  '2N': {
    term: { de: `2N`, en: `2N` },
    def: {
      de: `Redundanzkonzept: Die gesamte Versorgung ist zweimal vollständig und unabhängig vorhanden (Pfad A und B). Jeder Pfad kann allein die volle Last tragen.`,
      en: `Redundancy concept: the entire supply exists twice, complete and independent (path A and B). Each path can carry the full load on its own.`,
    },
  },
  'N+1': {
    term: { de: `N+1`, en: `N+1` },
    def: {
      de: `Es gibt eine Komponente mehr, als für die Last nötig ist (N = Bedarf). Fällt eine aus oder wird sie gewartet, übernimmt die Reserve.`,
      en: `There is one component more than the load requires (N = need). If one fails or is being serviced, the spare takes over.`,
    },
  },
  'Verfügbarkeitsklasse': {
    term: { de: `Verfügbarkeitsklasse (EN 50600)`, en: `Availability class (EN 50600)` },
    def: {
      de: `Einstufung der Infrastruktur nach der europäischen Normenreihe EN 50600 in die Klassen 1 bis 4 – von einem einfachen Pfad ohne Redundanz (1) bis zu mehreren aktiven, fehlertoleranten Pfaden (4).`,
      en: `Classification of the infrastructure according to the European standard series EN 50600 into classes 1 to 4 – from a single path without redundancy (1) to several active, fault-tolerant paths (4).`,
    },
  },
  'Tier': {
    term: { de: `Tier (Uptime Institute)`, en: `Tier (Uptime Institute)` },
    def: {
      de: `Klassifizierung des US-amerikanischen Uptime Institute in Tier I bis IV. Tier III bedeutet wartbar im laufenden Betrieb, Tier IV fehlertolerant. Ähnlich, aber nicht identisch mit den EN-50600-Klassen.`,
      en: `Classification by the US-based Uptime Institute into Tier I to IV. Tier III means concurrently maintainable, Tier IV fault-tolerant. Similar, but not identical to the EN 50600 classes.`,
    },
  },
  'PDU': {
    term: { de: `PDU (Power Distribution Unit)`, en: `PDU (power distribution unit)` },
    def: {
      de: `Stromverteiler. Im Rack eine intelligente Steckdosenleiste mit Messung, Schaltfunktion und Netzwerkanschluss; im Elektroraum die Verteilung hinter der USV.`,
      en: `Power distributor. In the rack, an intelligent power strip with metering, switching and a network connection; in the electrical room, the distribution downstream of the UPS.`,
    },
  },
  'Stromschiene': {
    term: { de: `Stromschiene (Busway)`, en: `Busway (busbar trunking)` },
    def: {
      de: `Gekapselte Kupfer- oder Aluminiumleiter, die große Ströme kompakt und verlustarm verteilen. Racks werden über steckbare Abgangskästen angeschlossen.`,
      en: `Enclosed copper or aluminium conductors that distribute large currents compactly and with low losses. Racks are connected via plug-in tap-off boxes.`,
    },
  },
  'PUE': {
    term: { de: `PUE (Power Usage Effectiveness)`, en: `PUE (power usage effectiveness)` },
    def: {
      de: `Gesamte Jahresenergie des Rechenzentrums geteilt durch die Jahresenergie der IT (EN 50600-4-2). Idealwert 1,0. Hier etwa 1,17; neue Rechenzentren in Deutschland müssen laut EnEfG höchstens 1,2 erreichen.`,
      en: `Total annual energy of the data center divided by the annual energy of the IT (EN 50600-4-2). Ideal value 1.0. Here about 1.17; under the EnEfG, new data centers in Germany must reach at most 1.2.`,
    },
  },
  'WUE': {
    term: { de: `WUE (Water Usage Effectiveness)`, en: `WUE (water usage effectiveness)` },
    def: {
      de: `Jährlicher Wasserverbrauch des Standorts in Litern geteilt durch die IT-Energie in kWh. Einheit: l/kWh. Verdunstungskühlung erhöht die WUE deutlich.`,
      en: `Annual water use of the site in litres divided by the IT energy in kWh. Unit: l/kWh. Evaporative cooling increases the WUE significantly.`,
    },
  },
  'ERF': {
    term: { de: `ERF (Energy Reuse Factor)`, en: `ERF (energy reuse factor)` },
    def: {
      de: `Anteil der Energie, die außerhalb des Rechenzentrums weitergenutzt wird – meist als Abwärme –, bezogen auf den Gesamtenergieverbrauch (EN 50600-4-6). Das EnEfG fordert für neue Rechenzentren 10–20 %.`,
      en: `Share of the energy that is reused outside the data center – usually as waste heat – relative to the total energy consumption (EN 50600-4-6). The EnEfG requires 10–20% for new data centers.`,
    },
  },
  'Freie Kühlung': {
    term: { de: `Freie Kühlung`, en: `Free cooling` },
    def: {
      de: `Kühlung ohne Kältemaschine: Kalte Außenluft kühlt das Wasser über Rückkühler und Wärmeübertrager. Spart viel Energie, weil kein Verdichter läuft.`,
      en: `Cooling without a chiller: cold outside air cools the water via dry coolers and heat exchangers. Saves a lot of energy because no compressor runs.`,
    },
  },
  'Kaltwassersatz': {
    term: { de: `Kaltwassersatz (Kältemaschine)`, en: `Chiller` },
    def: {
      de: `Maschine, die Wasser mit einem Kompressionskältekreis abkühlt: Verdampfer, Verdichter, Verflüssiger und Expansionsventil.`,
      en: `Machine that cools water using a vapour-compression refrigeration cycle: evaporator, compressor, condenser and expansion valve.`,
    },
  },
  'COP': {
    term: { de: `COP (Leistungszahl)`, en: `COP (coefficient of performance)` },
    def: {
      de: `Verhältnis von Nutzleistung (Kälte oder Wärme) zu elektrischer Leistung. COP 6 heißt: 1 kW Strom bewegt 6 kW Wärme. Bei Kältemaschinen spricht man auch von EER.`,
      en: `Ratio of useful output (cooling or heating) to electrical power. COP 6 means: 1 kW of electricity moves 6 kW of heat. For chillers, the term EER is also used.`,
    },
  },
  'Rückkühler': {
    term: { de: `Rückkühler`, en: `Dry cooler` },
    def: {
      de: `Wärmeübertrager im Freien: Ventilatoren saugen Außenluft durch ein Lamellenregister und geben so die Wärme des Glykolkreises an die Umgebung ab.`,
      en: `Outdoor heat exchanger: fans draw outside air through a finned coil and thus release the heat of the glycol loop to the environment.`,
    },
  },
  'Adiabatische Kühlung': {
    term: { de: `Adiabatische Kühlung`, en: `Adiabatic cooling` },
    def: {
      de: `Wasser verdunstet im Luftstrom vor dem Rückkühler und kühlt die Luft ab (Verdunstungskälte). Hilft an heißen Tagen, verbraucht aber Wasser.`,
      en: `Water evaporates in the air stream in front of the dry cooler and cools the air (evaporative cooling). Helps on hot days but consumes water.`,
    },
  },
  'Kaltgang/Warmgang': {
    term: { de: `Kaltgang / Warmgang`, en: `Cold aisle / hot aisle` },
    def: {
      de: `Racks stehen Front an Front und Rücken an Rücken. Im Kaltgang saugen die Server kühle Luft an, in den Warmgang blasen sie die erwärmte Luft aus.`,
      en: `Racks are placed front to front and back to back. In the cold aisle the servers draw in cool air; into the hot aisle they blow out the heated air.`,
    },
  },
  'Einhausung': {
    term: { de: `Einhausung (Containment)`, en: `Containment` },
    def: {
      de: `Wände, Türen und Dächer, die den Kalt- oder Warmgang abtrennen, damit sich kalte und warme Luft nicht mischen.`,
      en: `Walls, doors and roofs that separate the cold or hot aisle so that cold and warm air do not mix.`,
    },
  },
  'CRAH/CRAC': {
    term: { de: `CRAH / CRAC`, en: `CRAH / CRAC` },
    def: {
      de: `Umluftklimageräte für IT-Räume. Ein CRAC hat einen eigenen Kältekreis mit Verdichter, ein CRAH nutzt ein Kaltwasser-Register und hat nur Lüfter und Ventile.`,
      en: `Air units for IT rooms. A CRAC has its own refrigeration circuit with a compressor; a CRAH uses a chilled-water coil and has only fans and valves.`,
    },
  },
  'Fan Wall': {
    term: { de: `Fan Wall (Lüfterwand)`, en: `Fan wall` },
    def: {
      de: `Wand aus vielen drehzahlgeregelten Ventilatoren, die gekühlte Luft großflächig und langsam in die Datenhalle blasen.`,
      en: `Wall made of many speed-controlled fans that blow cooled air into the data hall over a large area and at low velocity.`,
    },
  },
  'CDU': {
    term: { de: `CDU (Coolant Distribution Unit)`, en: `CDU (coolant distribution unit)` },
    def: {
      de: `Gerät, das den Gebäudewasserkreis (FWS) über einen Wärmeübertrager vom Kühlkreis der Racks (TCS) trennt und diesen mit Pumpen, Filtern und Sensoren regelt.`,
      en: `Unit that separates the facility water loop (FWS) from the cooling loop of the racks (TCS) via a heat exchanger and controls the latter with pumps, filters and sensors.`,
    },
  },
  'Direct-to-Chip': {
    term: { de: `Direct-to-Chip (DLC)`, en: `Direct-to-chip (DLC)` },
    def: {
      de: `Flüssigkeitskühlung, bei der Kühlplatten direkt auf CPU und GPU sitzen. Die Flüssigkeit nimmt die Wärme dort auf, wo sie entsteht.`,
      en: `Liquid cooling in which cold plates sit directly on the CPU and GPU. The liquid absorbs the heat right where it is generated.`,
    },
  },
  'Abwärmenutzung': {
    term: { de: `Abwärmenutzung`, en: `Waste heat reuse` },
    def: {
      de: `Nutzung der Wärme aus dem Rechenzentrum, z. B. für Fernwärme oder Gebäudeheizung. Meist hebt eine Wärmepumpe die Temperatur auf 70–90 °C an.`,
      en: `Use of the heat from the data center, e.g. for district heating or building heating. Usually a heat pump raises the temperature to 70–90 °C.`,
    },
  },
  'VESDA': {
    term: { de: `VESDA / Ansaugrauchmelder (RAS)`, en: `VESDA / aspirating smoke detector (ASD)` },
    def: {
      de: `Rauchmeldesystem, das über ein Rohrnetz ständig Luftproben ansaugt und mit einem Laser auf kleinste Rauchpartikel prüft. VESDA ist ein verbreiteter Produktname.`,
      en: `Smoke detection system that constantly draws in air samples through a pipe network and checks them with a laser for the tiniest smoke particles. VESDA is a widespread product name.`,
    },
  },
  'Inertgas': {
    term: { de: `Inertgas`, en: `Inert gas` },
    def: {
      de: `Reaktionsträges Gas wie Stickstoff oder Argon. Als Löschmittel senkt es den Sauerstoffanteil im Raum auf etwa 12 %, sodass ein Feuer erstickt – ohne Rückstände.`,
      en: `Unreactive gas such as nitrogen or argon. As an extinguishing agent it lowers the oxygen content in the room to about 12%, smothering a fire – without residue.`,
    },
  },
  'BMZ': {
    term: { de: `BMZ (Brandmeldezentrale)`, en: `Fire alarm control panel (BMZ)` },
    def: {
      de: `Zentrale, die alle Brandmelder auswertet, die Feuerwehr alarmiert und Brandfallsteuerungen auslöst, etwa die Löschanlage.`,
      en: `Control panel that evaluates all fire detectors, alerts the fire brigade and triggers fire controls such as the extinguishing system.`,
    },
  },
  'EnEfG': {
    term: { de: `EnEfG (Energieeffizienzgesetz)`, en: `EnEfG (German Energy Efficiency Act)` },
    def: {
      de: `Deutsches Gesetz von 2023. Für Rechenzentren ab 300 kW (§ 11): PUE ≤ 1,2 für neue Rechenzentren (Betrieb ab Juli 2026); bestehende ≤ 1,5 ab Juli 2027 und ≤ 1,3 ab Juli 2030; ERF 10/15/20 % für neue Rechenzentren; Ökostrom bilanziell 50 % seit 2024, 100 % ab 2027. Eine Novelle ist 2026 im Bundestag; der Regierungsentwurf sieht u. a. mildere Werte für bestehende Rechenzentren (1,6 bzw. 1,4) und längere Fristen vor. Aktuellen Stand prüfen!`,
      en: `German law from 2023. For data centers from 300 kW (Section 11): PUE ≤ 1.2 for new data centers (operation from July 2026); existing ones ≤ 1.5 from July 2027 and ≤ 1.3 from July 2030; ERF 10/15/20% for new data centers; renewable electricity on balance 50% since 2024, 100% from 2027. An amendment is before the Bundestag in 2026; the government draft provides, among other things, for milder values for existing data centers (1.6 and 1.4) and longer deadlines. Check the current status!`,
    },
  },
  'HVO': {
    term: { de: `HVO (hydriertes Pflanzenöl)`, en: `HVO (hydrotreated vegetable oil)` },
    def: {
      de: `Paraffinischer Dieselersatz aus hydrierten Pflanzen- und Abfallölen (Norm EN 15940). Kann in Notstromaggregaten Diesel ersetzen, ist lange lagerstabil und senkt die CO₂-Bilanz deutlich.`,
      en: `Paraffinic diesel substitute made from hydrotreated vegetable and waste oils (standard EN 15940). Can replace diesel in standby generators, stays stable in storage for a long time and significantly reduces the carbon footprint.`,
    },
  },
  'Selektivität': {
    term: { de: `Selektivität`, en: `Selectivity` },
    def: {
      de: `Abstimmung der Schutzgeräte, sodass bei einem Fehler nur das Schutzorgan direkt vor der Fehlerstelle auslöst – und nicht die ganze Anlage abschaltet.`,
      en: `Coordination of protective devices so that, in the event of a fault, only the device directly upstream of the fault trips – instead of shutting down the entire installation.`,
    },
  },
  'Potentialausgleich': {
    term: { de: `Potentialausgleich`, en: `Equipotential bonding` },
    def: {
      de: `Leitende Verbindung aller Metallteile mit der Erdungsanlage. So kann zwischen ihnen keine gefährliche Berührungsspannung entstehen.`,
      en: `Conductive connection of all metal parts to the earthing system. This prevents dangerous touch voltages between them.`,
    },
  },
  'ASHRAE': {
    term: { de: `ASHRAE-Empfehlung (18–27 °C)`, en: `ASHRAE recommended range (18–27 °C)` },
    def: {
      de: `Die US-Fachorganisation ASHRAE empfiehlt für die Ansaugluft von IT-Geräten 18–27 °C. Wärmere Zuluft spart Kühlenergie und ermöglicht mehr freie Kühlung.`,
      en: `The US professional organisation ASHRAE recommends 18–27 °C for the inlet air of IT equipment. Warmer supply air saves cooling energy and allows more free cooling.`,
    },
  },
};

export default { hotspots, tour, quiz, glossary };
