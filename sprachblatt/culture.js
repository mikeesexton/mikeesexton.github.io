import {esc} from './core.js';

const tracks = [
 ['Nena · 99 Luftballons','Fpu5a0Bl8eY'],
 ['Peter Schilling · Major Tom (völlig losgelöst)','I20l28CnNaU'],
 ['Trio · Da Da Da','oo7Sv9eS6VM'],
 ['Nena · Irgendwie, irgendwo, irgendwann','oMHLkcc9I9c'],
 ['Falco · Der Kommissar','8-bgiiTxhzM'],
 ['Herbert Grönemeyer · Männer','QvUxi7X6lBg'],
 ['Nina Hagen · Du hast den Farbfilm vergessen','R5LtP_8qKfg']
];
function listen(...ids){
 return ids.map(i=>'<p><a class="textlink" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v='+tracks[i][1]+'">▶ '+esc(tracks[i][0])+'</a></p>').join('');
}
function reveal(label,body){return '<details><summary>'+label+'</summary><p>'+body+'</p></details>'}
function photo(name,alt){return '<img class="task-image" src="assets/'+name+'" alt="'+alt+'">'}
function crossword(){
 // Across answers intersect the vertical answer USA in the center column.
 const rows=['HUT','AST','RAT'];
 const cells=rows.map((row,r)=>'<div>'+[...row].map((letter,c)=>'<input aria-label="Zeile '+(r+1)+', Spalte '+(c+1)+'" style="width:2.6em;text-align:center;text-transform:uppercase" maxlength="1" data-letter="'+letter+'">').join('')+'</div>').join('');
 return '<p>Waagerecht: ① Kopfbedeckung mit Krempe. ② Teil eines Baums: AST oder ARM? ③ Empfehlung oder Gremium. Senkrecht in der Mitte: Staat mit Washington als Hauptstadt (Abkürzung).</p>'+cells+reveal('Auflösung','Waagerecht: HUT, AST, RAT. Die mittlere Spalte ergibt USA.'); 
}
const entries=[
 [25,'99 Luftballons','Nena','Musik',listen(0)+'<p>Wer sieht zuerst die Ballons, und wer hält sie für eine Bedrohung? Hör darauf, wann aus einer Beobachtung ein Befehl wird.</p>'],
 [50,'Gruß aus Berlin','Postkarte aus West-Berlin','Postkarte',photo('berlin.webp','Berlin')+'<blockquote>Liebe Ruth, heute bin ich extra früh zum Bahnhof Zoo gefahren. Hätte ich mir sparen können: Ulla kam mit dem nächsten Zug. Dafür haben wir uns beim Frühstück dermaßen verquatscht, dass wir beinahe auch ihren Zug zurück verpasst hätten! Herzliche Grüße, Eva</blockquote>'+reveal('Postkarte umdrehen','„Hätte ich mir sparen können“ heißt hier: Die Mühe war überflüssig. Wer sich verquatscht, redet so lange, dass die Zeit unbemerkt vergeht.')],
 [75,'Das Sprachblatt-Kreuzworträtsel','Rätselredaktion','Rätsel',crossword()],
 [100,'Neue Deutsche Welle','Drei Titel für dein Mixtape','Musik',listen(1,2,3)+'<p>Welcher Refrain kommt mit den wenigsten verschiedenen Wörtern aus?</p>'],
 [150,'Im Programmkino','Zwei Kritiken zu einem erfundenen Film','Film','<h4>Der letzte Anschluss</h4><p>„Eine Frau wartet auf den Zug. Erst als sie geht, merken wir, dass wir mit ihr gewartet haben. Eine hinreißende Geduldsprobe.“</p><p>„Die Bahnhofsuhr spielt ihre Rolle mit bewundernswerter Ausdauer. Dem übrigen Ensemble hätte man gelegentlich eine Abfahrt gegönnt.“</p>'+reveal('Zwischen den Zeilen','Die erste Kritik lobt die Wirkung der langen Einstellung. Die zweite lobt ausgerechnet die Uhr und verrät damit, wie langweilig sie die Menschen fand.')],
 [200,'Der Kommissar','Falco','Musik',listen(4)+reveal('Wienerisch mithören','„Schmäh“ kann Witz, Charme oder einen kleinen Schwindel meinen. „Schau“ ist die Aufforderung hinzusehen. Achte darauf, wann Falco vom Erzählen ins direkte Ansprechen wechselt.')],
 [250,'Die Sonntagsausgabe','Drei Rätsel zum Kaffee','Rätsel','<p>Wortleiter: Von HAUS zu MAUT in zwei Schritten. Ändere jeweils einen Buchstaben.</p>'+reveal('Wortleiter lösen','HAUS → MAUS → MAUT.')+'<p>Schlagzeile: „Bank nach Hochwasser wieder besetzt“. Wo sitzt man hier?</p>'+reveal('Zwei Lesarten','Auf der Sitzbank am Fluss oder am Schalter des Geldinstituts.')+'<p>Teekesselchen: Mein erstes begleitet ein Schloss. Mein zweites erklärt die Zeichen auf einer Karte.</p>'+reveal('Teekesselchen lösen','Der Schlüssel.') ],
 [300,'Männer','Herbert Grönemeyer','Musik',listen(5)+'<p>Welche Behauptung klingt für dich beim ersten Hören ernst? Hör dieselbe Stelle noch einmal und achte auf die Betonung.</p>'+reveal('Eine Lesart','Die Anhäufung widersprüchlicher Erwartungen macht das Männerbild brüchig. Man kann die Verletzlichkeit ernst nehmen und zugleich über die Pose lachen.')],
 [350,'Ein Abend in Wien','Aus dem Kaffeehaus','Postkarte','<div class="context"><h4>☕ Kaffeehauskarte</h4>Melange · Kleiner Brauner · Apfelstrudel mit Schlagobers</div><p>„Für mich einen kleinen Braunen. Und für dich?“ – „Ich bleib noch bei meiner Melange. Aber ein bisserl Schlagobers zum Strudel wär fein.“</p>'+reveal('Die Bestellung entschlüsseln','Ein kleiner Brauner ist ein kleiner schwarzer Kaffee mit etwas Milch oder Obers. Schlagobers heißt Schlagsahne, ein bisserl heißt ein bisschen.')],
 [400,'Die Pointe','Ein Bürocomic in drei Bildern','Comic','<p>👩‍💼 📄 ① „Ist der Bericht fertig?“</p><p>🧑‍💻 ⌨️ ② „Ich schreibe schon den letzten Satz.“</p>'+reveal('Drittes Bild aufdecken','🖥️ ③ Auf dem Bildschirm steht: „Vielen Dank für Ihre Geduld.“')+reveal('Was macht „schon“ hier?','„Schon“ lässt die Arbeit weit fortgeschritten erscheinen. Der letzte Satz lässt sich allerdings auch als Erstes tippen.')],
 [450,'Du hast den Farbfilm vergessen','Nina Hagen','Musik','<p>Warum ist der vergessene Farbfilm für die Erzählerin eine solche Katastrophe?</p>'+listen(6)+reveal('Nach dem Hören','Sie fürchtet, dass ihr später niemand glaubt, wie schön der Urlaub war. Die schwarzweißen Bilder können die Farbenpracht nicht bezeugen.')],
 [500,'Das Sprachblatt-Sonderheft','Die Pop-Ausgabe','Sonderheft',photo('cassette-720.jpg','Kassette auf dem Titel der Pop-Ausgabe')+'<h4>Wer spricht da eigentlich?</h4><p>Bei Nena verfolgen wir, wie ein Missverständnis immer größere Kreise zieht. Bei Falco stehen wir plötzlich mitten in einem Gespräch. Nina Hagen wiederum singt so unmittelbar zu ihrem Gegenüber, dass wir uns wie unfreiwillige Zeugen eines Urlaubsstreits fühlen. Beim Wiederhören lohnt sich eine kleine Frage: Wen meint das jeweilige Du?</p><h4>Schlussrätsel</h4><p>Ich kann reißen, obwohl ich aus Tönen bestehe. Im Gespräch verliere ich mich; eine Sängerin kann mich wieder aufnehmen. Was bin ich?</p>'+reveal('Auflösung','Der Faden – hier der musikalische oder erzählerische Faden.')+'<h4>Deine Jukebox</h4>'+listen(0,1,2,3,4,5,6)]
];
export const culture = entries.map(([at,title,creator,category,body])=>({at,title,creator,category,body,year:'Sprachblatt'}));
export function threshold(w,i){return w.at ?? (i+1)*100}
export function orderedRewards(rewards){return rewards.map((w,i)=>({w,i,at:threshold(w,i)})).sort((a,b)=>a.at-b.at||b.i-a.i)}
