export const modes=[
 ['lesen','Lesen','Texte deuten','book','sage',['story','choice']],
 ['hoeren','Hören','Radio & Diktat','headphones','blue',['radio','dictation']],
 ['schreiben','Schreiben','Präzise formulieren','pen','',['cloze','edit','translation']],
 ['sprechen','Sprechen','Aussprache & Dialog','bubble','lilac',['speak','roleplay']],
 ['wortschatz','Wortschatz','Neue Wörter & Wiederholung','book','sage',[]],
 ['paare','Wortpaare','Begriffe verbinden','layers','butter',['match']],
 ['satzbau','Satzbau','Wörter anordnen','list','sage',['tiles']],
 ['uebersetzen','Übersetzen','Sprachwechsel','globe','blue',['translation']],
 ['rollenspiel','Rollenspiel','Im Gespräch reagieren','bubble','lilac',['roleplay']],
 ['hoerpaare','Hörpaare','Gehörtes zuordnen','headphones','blue',[]],
 ['hoersatz','Hörsatz','Gehörtes aus Wörtern bauen','headphones','blue',[]],
 ['hoerluecke','Hörlücke','Genau hinhören','radio','blue',[]],
 ['bildwahl','Bildwahl','Bild und Begriff verbinden','eye','butter',[]],
 ['bild','Bilddeutung','Genau hinsehen','eye','sage',[]],
 ['szene','Erkundung','Im Filmarchiv','film','butter',[]],
 ['tempo','Zeitspiel','Paare in 60 Sekunden','clock','',[]],
 ['stufen','Tempostufen','Drei schnelle Runden','level','lilac',[]],
 ['meister','Meisterrunde','Fehlerfrei üben','trophy','butter',[]],
 ['rueckblick','Fehlerrunde','Gezielt wiederholen','repeat','',[]],
 ['wortliste','Meine Wörter','Gespeichertes abrufen','bookmark','sage',[]],
 ['studio','Gesprächsstudio','Freies KI-Gespräch','mic','blue',[]]
];
export const typeNames={story:'Leseverstehen',choice:'Bedeutung',cloze:'Lückentext',tiles:'Satzbau',translation:'Übersetzung',dictation:'Diktat',speak:'Sprechtraining',match:'Wortpaare',radio:'Hörbeitrag',roleplay:'Rollenspiel',edit:'Textredaktion',audioMatch:'Hörpaare',picture:'Bilddeutung',visual:'Bildwahl',adventure:'Erkundung'};
export const pictureTasks=[
 ['berlin.webp','Welche Bildunterschrift trennt die Beobachtung von ihrer Deutung?',['Auf der Mauer stehen Menschen. Die Szene lässt sich als Aneignung eines Grenzraums lesen.','Alle Abgebildeten äußern dieselbe politische Forderung.','Jeder auf der Mauer war soeben aus Ost-Berlin gekommen.'],'„Lässt sich … lesen“ kennzeichnet eine Deutung. Herkunft und Absicht kann das Foto allein nicht belegen.'],
 ['cinema.jpg','Welche Formulierung bleibt bei dem, was die historische Abbildung belegt?',['Die Abbildung zeigt einen Projektor und macht seine Mechanik sichtbar.','Die Abbildung beweist, dass jeder Vorführraum so eingerichtet war.','Am Apparat erkennt man zweifelsfrei den Titel des vorgeführten Films.'],'Die Abbildung dokumentiert ein Gerät. Über Aufführungsorte und gezeigte Filme gibt sie allein keine Auskunft.'],
 ['cassette-720.jpg','Welche Bildlegende unterscheidet Medium und Inhalt?',['Zu sehen ist eine Kassette. Aus ihrem Gehäuse lässt sich die Aufnahme nicht erschließen.','Was auf dem Band zu hören ist, geht unmittelbar aus der Form hervor.','Die Kassette belegt, dass ihr Besitzer ausschließlich Popmusik hörte.'],'„Aus etwas erschließen“ bezeichnet eine begründete Schlussfolgerung. Das Gehäuse verrät die Aufnahme hier nicht.']
].map(([image,prompt,options,explanation])=>({type:'picture',instruction:'Beschreibe den Aussagewert des Bildes.',image,prompt,options,answers:[options[0]],explanation}));
export const archiveScenes=[
 ['Im Filmarchiv','Du suchst für ein Radioporträt über Berlin 1989 eine Aufnahme. Am Eingang stehen Lesesaal, Findmittel und Vorführraum zur Wahl.','Wo ermittelst du zuerst die Signatur?',['Im Findmittel nach dem Bestand suchen.','Im Vorführraum einen Platz reservieren.','Im Lesesaal die Aufnahme zitieren.'],'Ein Findmittel erschließt den Bestand. Die Signatur bezeichnet die gesuchte Archivalie.'],
 ['Bei der Archivarin','Im Katalog steht „vermutlich Dezember 1989“. Die Archivarin fragt, welche Angabe du senden möchtest.','Welche Antwort bewahrt die Unsicherheit der Quelle?',['„Die Aufnahme stammt vermutlich aus dem Dezember 1989.“','„Die Aufnahme entstand am Abend der Grenzöffnung.“','„Das Datum dürfte zweifelsfrei feststehen.“'],'„Vermutlich“ kennzeichnet eine vorläufige Datierung. Ein konkreter Aufnahmetag wäre eine neue Behauptung.'],
 ['Im Schneideraum','Ein Kollege möchte eine Pause aus der Aussage einer Zeitzeugin schneiden. Vor der Pause sagt sie „Ich glaube“, danach nennt sie einen Namen.','Welche Anweisung bewahrt den Sinn?',['Die Einschränkung mit dem Namen zusammenlassen.','„Ich glaube“ als überflüssige Einleitung streichen.','Die beiden Teile in umgekehrter Reihenfolge senden.'],'Mit „ich glaube“ markiert die Sprecherin ihre Unsicherheit. Der Schnitt würde aus einer Vermutung eine Behauptung machen.']
].map(([place,context,prompt,options,explanation])=>({type:'adventure',instruction:place,context,prompt,options,answers:[options[0]],explanation}));
export const listeningGaps=[
 ['Die Zeitzeugin schränkt ihre frühere Aussage ausdrücklich ein.','Die Zeitzeugin ___ ihre frühere Aussage ausdrücklich ___.',['schränkt … ein','räumt … ein','schiebt … auf'],'„Eine Aussage einschränken“ bedeutet, ihren Geltungsbereich enger zu fassen.'],
 ['Die Kritikerin bezweifelt, dass sich beide Fassungen ergänzen.','Die Kritikerin ___, dass sich beide Fassungen ergänzen.',['bezweifelt','bekräftigt','bestreitet nicht'],'„Bezweifeln“ markiert einen Vorbehalt gegenüber dem Inhalt des Nebensatzes.'],
 ['Der Bericht legt lediglich nahe, dass die Abstimmung knapp war.','Der Bericht legt ___ nahe, dass die Abstimmung knapp war.',['lediglich','ausdrücklich','auffällig'],'„Lediglich“ begrenzt die Aussagekraft des Berichts.'],
 ['Die Aufnahme dürfte wenige Wochen später entstanden sein.','Die Aufnahme ___ wenige Wochen später entstanden sein.',['dürfte','sollte','musste'],'„Dürfte“ hat hier eine epistemische Bedeutung. Die Sprecherin äußert eine vorsichtige Vermutung.'],
 ['In der Rückschau erscheint der Ausgang beinahe zwangsläufig.','In der Rückschau erscheint der Ausgang ___ zwangsläufig.',['beinahe','keineswegs','unbedingt'],'„Beinahe“ lässt einen kleinen, entscheidenden Abstand zur Behauptung der Zwangsläufigkeit.'],
 ['Der Schnitt nimmt die Antwort der Zeitzeugin vorweg.','Der Schnitt ___ die Antwort der Zeitzeugin ___.',['nimmt … vorweg','greift … auf','gibt … wieder'],'„Vorwegnehmen“ heißt, etwas früher zu zeigen, als sein Platz im Ablauf erwarten lässt.']
].map(([audio,prompt,options,explanation])=>({type:'radio',instruction:'Höre auf die genaue Formulierung.',prompt,options,answers:[options[0]],explanation,audio}));
export const visualChoices=[
 ['Welche Abbildung zeigt ein Trägermedium, dessen Inhalt durch Überspielen verändert werden kann?','cassette-720.jpg','Ein Magnetband kann überspielt werden. Medium und aufgezeichneter Inhalt lassen sich deshalb auseinanderhalten.'],
 ['Welches Bild eignet sich als zeitgenössischer visueller Beleg für die Menschenmenge am Brandenburger Tor im Dezember 1989?','berlin.webp','Die Fotografie dokumentiert eine sichtbare Situation. Sie gibt die Beweggründe der einzelnen Menschen nicht unmittelbar wieder.'],
 ['Welche Abbildung zeigt einen Apparat, der Einzelbilder als Bewegungsablauf vorführt?','cinema.jpg','Der Projektor ist das Vorführgerät. Der Bildträger läuft durch seinen Mechanismus.']
].map(([prompt,correct,explanation])=>({type:'visual',instruction:'Wähle das passende Bild.',prompt,options:['cassette-720.jpg','berlin.webp','cinema.jpg'],answers:[correct],explanation}));
export const imageNames={'cassette-720.jpg':'Kompaktkassette','berlin.webp':'Menschen auf der Berliner Mauer','cinema.jpg':'Historischer Filmprojektor'};
