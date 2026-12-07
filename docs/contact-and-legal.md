# Anfrageweg und Rechtstexte

## Umgesetzt

- Allgemeine Anfrage-Buttons führen zur Kontaktsektion der jeweiligen Sprachversion.
- Paket-Anfragen öffnen einen `mailto:`-Entwurf an `hello@cardellino.tech`. Paketname und deutsche bzw. englische Nachricht werden vollständig URL-kodiert übernommen.
- Die Kontaktsektion zeigt die kopierbare Adresse und erklärt, dass das eigene E-Mail-Programm geöffnet wird. Die Website sendet keine E-Mails und speichert keine Anfragen.
- Impressum unter `/de/imprint` bzw. `/en/imprint` und Datenschutz unter `/de/privacy` bzw. `/en/privacy`; Footer und Sprachwechsel verlinken die passende Seite. Die Seitennavigation führt von Rechtstexten zurück zur Landingpage.
- Die Geschäftsdaten sind zentral in `lib/business.mjs` gepflegt. Verwendet werden ausschließlich die vom Nutzer bestätigten Angaben: Dominic Cardellino, Grünewaldstraße 4/1, 71083 Herrenberg, Deutschland, hello@cardellino.tech. Kleinunternehmerstatus ist keine Rechtsform und wird nicht als solche ausgegeben.

## Bestätigt und vor Veröffentlichung noch zu prüfen

- Der Nutzer hat bestätigt: keine USt-IdNr., Wirtschafts-Identifikationsnummer oder Registereintragung vorhanden; diese Felder werden weggelassen.
- Der Nutzer hat united-domains als Postfachanbieter bestätigt. Die Datenschutzhinweise nennen united-domains GmbH und verlinken deren Informationen. Die Aufbewahrungsregeln sind inzwischen beschlossen und in beiden Datenschutzhinweisen beschrieben; ihre technische Umsetzung ist anhand des tatsächlich verwendeten Mailprodukts zu prüfen.
- Vollständige End-to-End-Zustellung: Eine Nachricht mit dem echten Mailprogramm absenden und Eingang im Geschäftspostfach kontrollieren. Die automatisierten Tests lösen keinen Versand und keine Registrierung eines externen Dienstes aus.

## Separater Hosting-PR

Der Nutzer hat die technische Hosting-Umsetzung ausdrücklich einem separaten PR vorbehalten. Hetzner Online GmbH mit Standort Nürnberg und das Löschkonzept sind inzwischen bestätigt und als geplanter Produktionsbetrieb beschrieben. Es werden keine Löschjobs, Serverzugriffe oder Änderungen am Postfach in diesem PR ausgeführt. Die Datenschutzhinweise enthalten bis zur Hostingprüfung einen sichtbaren Entwurfshinweis; `business.hostingPrivacyReviewed` bleibt `false`. Rechtstextseiten sind vorerst mit `noindex` gekennzeichnet. Das ist kein Zugriffsschutz.

Im Hosting-PR sind die tatsächlichen Datenfelder, die technische Umsetzung der beschlossenen Fristen, Auftragsverarbeitung und gegebenenfalls Drittlandübermittlungen zu prüfen und die Datenschutzhinweise mit dem tatsächlichen Betrieb abzugleichen. Der Hinweis wird erst nach dieser Prüfung entfernt. Rechtliche Texte müssen vor Veröffentlichung anhand der tatsächlichen Geschäfts- und Verarbeitungsabläufe freigegeben werden; die technische Umsetzung stellt keine Zusicherung rechtlicher Vollständigkeit dar.

## Quellen für die Entwurfsprüfung

- [§ 5 DDG](https://www.gesetze-im-internet.de/ddg/__5.html)
- [DSGVO](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32016R0679), insbesondere Art. 6, 13 und die Betroffenenrechte
- [Landesbeauftragter für Datenschutz und Informationsfreiheit Baden-Württemberg](https://www.baden-wuerttemberg.datenschutz.de/)

## Geplanter Hostingweg nach DKF-Vorbild

Der Nutzer möchte den technischen Hostingansatz aus `dcardellino/dkf` übernehmen. Die gelesenen Dateien `docs/deployment-hetzner.md`, `deploy/compose.yaml`, `deploy/nginx/dkf-bikes.conf` und `.github/workflows/deploy.yml` beschreiben einen Hetzner-VPS mit Docker, Nginx auf dem Host und certbot/Let's Encrypt. GitHub Actions baut Containerimages und veröffentlicht sie über GHCR; der Server wird per SSH aktualisiert. Das ist die gewünschte Architektur, kein Nachweis der tatsächlich laufenden CardellinoTech-Konfiguration.

Für CardellinoTech reichen der App-Container und der Proxy. Die DKF-Datenbank, der Formularschutz und die zugehörigen Aufbewahrungsregeln sind kein Bestandteil dieser Website und werden nicht übernommen.

Vor dem Entfernen des Datenschutz-Entwurfshinweises fehlen konkret:

1. Der Nutzer hat den Hetzner-Standort Nürnberg bestätigt. Das verantwortliche Kundenkonto und der tatsächlich verwendete Server sind bei der Einrichtung zuzuordnen.
2. Bestätigung eines auf die Verarbeitung passenden AV-Vertrags mit Hetzner. Nicht behaupten, dass dieser bereits abgeschlossen ist.
3. Tatsächliches Nginx-Logformat und die Datenfelder, getrennt für Zugriffs- und Fehlerprotokolle. In der DKF-Referenz sind beide Logs aktiv; die Löschfristen und ein mögliches geerbtes Format fehlen dort.
4. Technische Umsetzung der inzwischen beschlossenen Aufbewahrung und Löschung für Nginx-Logs, Containerlogs und Sicherungen (siehe unten). Drei Docker-Logdateien zu je 10 MB sind eine Größenbegrenzung, keine feste Speicherdauer. Die 24-Stunden-Regel des DKF-IP-Hashes betrifft nicht Nginx-Logs.
5. Tatsächliche weitere Empfänger oder Dienste auf dem Anfrageweg, zum Beispiel ein zusätzlich vorgeschalteter CDN-/Proxy-Dienst oder externe Fehlerüberwachung. GitHub Actions und GHCR sind zunächst Build-/Verteilungswerkzeuge; Besucheranfragen werden dadurch nicht automatisch an GitHub weitergeleitet.
6. Umsetzung der beschlossenen Löschpraxis für erledigte E-Mail-Anfragen bei united-domains einschließlich der Trennung aufbewahrungspflichtiger Unterlagen und rollierender Sicherungen. Die DKF-Frist für Datenbankanfragen ist hier nicht übertragbar.

Die Datenschutzerklärung im DKF-Repository ist selbst ausdrücklich als Platzhalter gekennzeichnet. Sie ist keine fertige Vorlage für CardellinoTech. Beim Hosting-PR werden die bestätigten Datenflüsse und Fristen in beide Sprachfassungen eingearbeitet. `hostingPrivacyReviewed` bleibt bis dahin `false`.

Quellen zur Vertrags- und Informationsprüfung:

- [Datenschutz bei Hetzner](https://docs.hetzner.com/de/general/company-and-policy/data-protection-at-hetzner/)
- [Informationen zu Datenschutzerklärungen der IHK Rhein-Neckar](https://www.ihk.de/rhein-neckar/recht/datenschutz-itrecht-internetrecht/datenschutz/datenschutzerklaerung-4502986)


## Beschlossenes Löschkonzept (7. Dezember 2026)

Vom Nutzer freigegeben und in die deutsche und englische Datenschutzerklärung übernommen. Dies dokumentiert das Soll-Konzept; es behauptet keine bereits eingerichtete technische Löschung.

| Datenkategorie | Beschlossene Frist / Behandlung |
| --- | --- |
| Nginx-Zugriffsprotokolle mit IP-Adressen | Spätestens 7 Tage nach Erfassung löschen. |
| Fehler- und Containerprotokolle | Spätestens 7 Tage nach Erfassung löschen; keine E-Mail-Inhalte, Zugangsdaten oder vollständigen Anfrageinhalte protokollieren. |
| Unverbindliche Erstkontakte ohne Auftrag und ohne Aufbewahrungspflicht | 6 Monate nach Abschluss der Anfrage löschen. |
| Erforderliche Korrespondenz einer laufenden Geschäftsbeziehung | Nur so lange wie erforderlich; gesetzlich aufzubewahrende Unterlagen gesondert archivieren. |
| Aufbewahrungspflichtige geschäftliche Korrespondenz | Regelmäßig 6 Jahre, abhängig vom Inhalt und den anwendbaren Pflichten. |
| Rechnungen und Buchungsbelege | Regelmäßig 8 Jahre. |
| Technische Sicherungen | Rollierend höchstens 30 Tage; kein Ersatz für das gesetzlich erforderliche Geschäftsarchiv. |

Gesetzliche Fristen beginnen grundsätzlich am Ende des maßgeblichen Kalenderjahres. Abweichende Pflichten und erforderliche Verlängerungen, etwa bei offenen steuerlichen Verfahren, bleiben unberührt. Bei konkreten Sicherheitsvorfällen dürfen ausschließlich erforderliche Protokollausschnitte begründet gesondert länger gesichert werden, nicht pauschal alle Logs.

### Abnahmekriterien für den separaten Hosting-PR

- Zeitbasierte Löschung für aktive und rotierte Nginx- und Containerlogs einrichten und testen. Größenlimits allein erfüllen die 7-Tage-Frist nicht.
- Protokolle mit 7-Tage-Frist aus länger aufbewahrten Sicherungen ausnehmen. Auch Snapshots und gegebenenfalls zentrale Logsammler berücksichtigen.
- Technische Sicherungen nach spätestens 30 Tagen überschreiben oder löschen. Bereits aktiv gelöschte sonstige Daten dürfen nur bis zum Ablauf der bestehenden Sicherung, höchstens weitere 30 Tage, darin verbleiben und nicht weiter regulär genutzt werden.
- Nach einer Wiederherstellung zuvor gelöschte Daten erneut entfernen, bevor sie in den produktiven Gebrauch gelangen.
- Erledigte, nicht aufbewahrungspflichtige Anfragen bei united-domains klassifizieren und nach 6 Monaten einschließlich relevanter Kopien/Papierkorb löschen. Gesetzlich aufzubewahrende Inhalte geordnet im getrennten Geschäftsarchiv erhalten.
- Tatsächliche Datenfelder, das passende Vertragskonto und den abgeschlossenen Hetzner-AV-Vertrag prüfen. Der verlinkte allgemeine Vertragstext ersetzt keine Bestätigung des Abschlusses.
- Erst nach technischem Nachweis und dem Abgleich beider Sprachfassungen `hostingPrivacyReviewed` freigeben und den Entwurfshinweis entfernen.

Primärquellen der Fristeneinordnung:

- [§ 147 AO](https://www.gesetze-im-internet.de/ao_1977/__147.html): gesetzliche Kategorien, Fristen, Fristbeginn und Verlängerungen.
- [§ 14b UStG](https://www.gesetze-im-internet.de/ustg_1980/__14b.html): Rechnungsaufbewahrung.
- [Hamburgische Datenschutzaufsicht: Hinweise für Websitebetreiber](https://datenschutz-hamburg.de/fileadmin/user_upload/HmbBfDI/Datenschutz/Informationen/2023-04-Information_Webseitenbetreiber_innen.pdf): 7 Tage als Richtwert für Sicherheitslogs, keine pauschale gesetzliche Frist.
- [Hetzner-AV-Vertrag](https://www.hetzner.com/AV/DPA_de.pdf): allgemeiner Vertragstext; Abschluss im Kundenkonto noch zu bestätigen.
