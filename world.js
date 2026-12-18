'use strict';
const ships=[
 {name:'Vidra',type:'Ekspedicijska fregata',hp:110,fuel:6,crew:3,armor:1,attack:0,reactor:0,desc:'Širok trup dobro podnosi prve nalete. Poslije svake pobjede mehaničari obnavljaju dodatnih 8 bodova trupa.'},
 {name:'Soko',type:'Presretač',hp:86,fuel:7,crew:2,armor:0,attack:1,reactor:1,desc:'Lak i brz. Od prvog leta ima snažniji napad i brže puni energiju. Pazi na osjetljivi trup.'},
 {name:'Zora',type:'Brod drevnih',hp:120,fuel:5,crew:4,armor:1,attack:0,reactor:1,desc:'Prsten ovog broda pamti prethodni ciklus. Perunova moć dostupna je već u prvom poglavlju.'}
];
const names=['John Doe','Mira','Perun','Narcissus'];
const zones=[
 {name:'Suvi Jadran',goal:'Luka bez mora',boss:'Carinik',foe:'Lovci na olupine',lore:'U kapi vode na boku broda pod mikroskopom vidim čitavo nebo. Četiri zvijezde, oko svake po jedna plava planeta. Prepisujem koordinate na poleđinu ugovora.'},
 {name:'Gromova šuma',goal:'Sveti hrast',boss:'Čuvar korijena',foe:'Gvozdena straža',lore:'U najstarijem godu hrasta čuje se ženski glas. „Brate, zašto si sve sjeme vratio u istu zemlju? Poslala sam ti kartu.“ Žena pjeva četiri broja. Mira ih zna iz majčine uspavanke.'},
 {name:'Ledeni sjever',goal:'Arhiv leda',boss:'Arhivar',foe:'Bijela flota',lore:'Pet slojeva polena iste jabuke. Između njih hiljade godina pepela. U petom sloju nalazimo opnu dovoljno tanku da je ponese svjetlost. I dovoljno čvrstu da sjeme preživi put.'},
 {name:'Crno ogledalo',goal:'Posljednji oltar',boss:'Narcissus',foe:'Odrazi',lore:'Na obodu prstena četiri su ležišta. Ispod njih otisak dlana s ožiljkom, istim onakvim kakav ima Mira. Crtež pokazuje kako se prsten okreće prema zvijezdama.'}
];
const intro=[
 [0,'Od moje čete ostali smo brod i ja. Treći dan kuvam istu šaku riže. Jutros u hangar ulazi žena s dvije pune vreće. Za njom starac. Na grudima drži praznu glinenu saksiju.'],
 [1,'Zovem se Mira. Treba da nas odvedeš do četiri oltara prije nego što se ugasi i posljednji. Prvi je na dnu Jadrana. Obje vreće su tvoje.'],
 [0,'Na poleđini karte pišem ugovor. Jedna vreća odmah, druga kad se vratimo. Mira toliko dugo drži olovku na istom mjestu da se na papiru napravi crna tačka. Onda potpiše.']
];
const gates=[
 [
  [1,'Vidiš one bijele crte na molu? Carinik ih je povlačio kredom svakog ljeta, da vidim koliko sam dalje otplivala. Još mu dugujem za jedan peškir.'],
  [0,'Iz tornja dopire umoran glas. „Mala, za vas dvoje imam dozvolu. Starca mi ostavi. Na spisku je putnika sa sva četiri broda koja su ovdje pristala prije potopa.“'],
  [1,'To je bilo prije devet hiljada godina. Johne, diži brod. Spušta nam kapije pred nosom.']
 ],[
  [0,'Čuvar korijena prikovao nas je za zemlju. Glas mu dolazi iz svake daske na palubi. „Obećao si da se više nećeš vratiti s praznom saksijom.“'],
  [0,'Prva munja raspolovi jarbol. Pred drugu starac podmetne šaku. Grom mu se ušunja u rukav kao pitoma životinja. Cijela se šuma povije do zemlje.'],
  [2,'Perun sam, Johne. Posljednji put kad sam prošao ovuda, zamolio sam Čuvara da me zaustavi ako ikad opet krenem istim putem. Drži riječ. Moram i ja.']
 ],[
  [1,'Arhivar nas pušta ako mu dam sjećanje na ono jutro pod hrastom. Kaže da uspomene čuva u ledu. Kaže i da ih se poslije više nikad neću sjetiti.'],
  [0,'U slušalicama začujem svoju četu kako pjeva u kamionu. Prošlo je dvadeset godina. Znam ko će sad da promaši ton.'],
  [0,'„Možeš ih slušati svakog dana“, nudi Arhivar. „Samo reci djevojci da pristane.“ Gasim vezu usred refrena.']
 ],[
  [3,'U džepu ti je ugovor presavijen načetvoro. Znam, jer ga i ja imam. Ako mi predaš starca, vratiću ti more. Ti i Mira možete da plivate do kraja života.'],
  [0,'Čujem sebe kako pitam koliko je to ljeta. Užasava me koliko sam spreman da mu povjerujem.'],
  [2,'Pogledaj vodu, Johne. Narcissus je već podigao kopiju tvog broda. Šta god da mu pošalješ, očekuj da ti se vrati s druge strane.']
 ]
];
const afterGate=[
 [
  [0,'Starac prisloni dlan na oltar. Svjetla se pale redom, od pristaništa do kuća na brdu. S druge strane zaliva neko nam baterijskom lampom otkucava „hvala“.'],
  [1,'Treći put me pita kako se zovem. Kod svakog oltara ostaviće dio sebe. Noćas ću ja s tobom držati stražu. Pusti ga da spava.']
 ],[
  [2,'Četiri puta ljudi su doveli svoj svijet do propasti. Četiri puta neko od nas dao je život da bi iz ove gline niklo novo sjeme. Vi ste peti. Ostao sam samo ja.'],
  [0,'Pred zoru mi Mira pod hrastom krpi šal. Pregrize konac i, još tako blizu, poljubi me. Ne mrdam. Drži iglu između dva prsta, tik uz moj vrat.'],
  [0,'Kasnije, dok spava, prvi put poslije rata pokušavam da zamislim sebe kao starca.']
 ],[
  [0,'Arhiv nam prikazuje kraj četvrtog ciklusa. Na obali sjedi dječak i pere noge. „Zaustavi snimak“, kažem. „Rekao si da je svijet već bio mrtav.“'],
  [2,'Rekao sam da mu je došao kraj. Kad se prsten pokrene, sve što je još živo postane prva kiša novog proljeća. I ja. I vas dvoje.'],
  [1,'Znala sam kad sam potpisala. Tada si mi bio čovjek s brodom. Sad stojim ovdje i računam koliko bi nam ostalo ljeta kad bismo okrenuli brod.']
 ],[
  [3,'Znaš kad sam pobijedio? Onog jutra pod hrastom. Samo je trebalo da dođeš pred prsten s nečim što se bojiš da izgubiš.'],
  [0,'Zlatna maska tone. Perun mi predaje saksiju. U glini je utisnut otisak dječijeg palca.'],
  [2,'Položi dlan na prsten i daću život za šesti ciklus. Ako ga ugasiš, Zemlja ostaje vama. Takva kakvu ste je zatekli jutros.']
 ]
];
const factions=['Izgubljeni','Pagani','Elita','Vojska','Hrišćani'];
const E=(name,kind,faction,who,body,options)=>({name,kind,faction,who,body,options});
const O=(label,delta,line)=>({label,delta,line});
// Existing saves refer to encounters by their position within a chapter.
const encounters=[
 [
 E('Radio-bova','rescue',0,1,'Iz zvučnika dopire dječiji glas. „Na krovu smo plavog hotela.“ Odavde se vide samo so i bijeli krovovi. Do mraka možemo pretražiti jedan kvart.',[
 O('Potraži ih iz vazduha',{fuel:-1,crew:1,trust:1,morale:1},'Na krovu ih je dvanaestoro. Prevozimo ih do luke. Njihova mehaničarka ostaje s nama.'),
 O('Proslijedi signal luci',{parts:3},'Luka plaća za dojavu. Do polijetanja još nema odgovora s krova.')]),
 E('Potopljeni voz','salvage',3,0,'Iz soli vire krovovi vagona. Na posljednjem je pečat vojne rezerve. So već izjeda noge stajnog trapa.',[
 O('Otvori teretni vagon',{parts:5,hp:-8},'Kora soli puca pod brodom. Prije nego što propadnemo, izvlačimo sanduk rezervnih dijelova.'),
 O('Ispumpaj gorivo',{fuel:3},'Miris dizela iz školskih dana. Nikad mu se nisam više obradovao.')]),
 E('Lučka ambulanta','trade',4,1,'Sestra skida zavoj s moje šake i odmah prepoznaje ožiljak. Isti takav nosi žena na fresci iza ambulante. Voljela bih da je vidim po danu.',[
 O('Popravi generator',{parts:-2,hp:24,trust:1},'Vraća se struja. Dok nam vare oplatu, Mira pod sijalicom precrtava svaku crtu s freske.'),
 O('Podijeli obrok s bolničarima',{morale:1,fuel:1},'Starac se prvi put nasmijao. Ujutro smo kraj rampe našli pun kanister.')]),
 E('Prvi konvoj','battle',0,0,'Lovci na olupine tjeraju tri civilne letjelice prema grebenu. Njihov komandni brod zaostaje. Imamo vremena za jedan prolaz.',[]),
 E('Solana','trade',2,0,'Trgovac u besprijekorno čistim cipelama mjeri brod pogledom. Danas kupuje gorivo. Sutra će, kaže, kupovati uspomene.',[
 O('Prodaj višak goriva',{fuel:-2,parts:7},'Cijena raste dok potpisujemo. Odlazimo prije nego što se predomisli.'),
 O('Prevezi njegov teret',{parts:3,fuel:1},'Sanduci su puni staklenih čaša. Uz svaku ide potvrda o porijeklu vode koja je nekad bila u njoj.')]),
 E('Vodena linija','relic',1,2,'Zagledaj se u urez na boku broda. Vodi prstom uz crtu dok ne osjetiš vlagu. Sad prinesi staklo. Reci mi vidiš li ih još sve četiri.',[]),
 E('Pješčani sat','salvage',1,0,'Vjetar je otkrio krov stare zvjezdarnice. Čuvarica nam nudi optiku ako joj pomognemo da oslobodi kupolu. Pješčani zid već guta horizont.',[
 O('Podigni kupolu',{fuel:-1,parts:4,trust:1},'Kroz okular gledamo posljednju kap leda na vrhu planine. Čuvarica nam prepušta rezervna sočiva.'),
 O('Skloni brod od oluje',{hp:16,morale:1},'U zavjetrini krpimo oplatu. Starac od ostataka lima pravi vjetrenjaču za djecu.')]),
 E('Ribarska mreža','rescue',3,1,'Dvojica ribara uhvatila su se za rep srušene vojne letjelice. Pijesak im je do pojasa. Stariji ne želi da pusti mrežu koju mu je splela žena.',[
 O('Povuci i letjelicu',{hp:-7,crew:1,parts:4},'Izvlačimo obojicu s mrežom i motorom. Mlađi pita ima li kod nas posla za navigatora.'),
 O('Priđi i pruži im ruku',{morale:1,trust:1},'Stariji konačno pušta mrežu. U šaci mu je ostalo dovoljno konopca za narukvicu.')])
 ],[
 E('Ugljenari','rescue',1,1,'Žena iz šume nešto šapuće starcu. Iza nje na nosilima čekaju ranjenici. Pokazuje mi put kroz niske oblake.',[
 O('Oslobodi skladište',{parts:-2,crew:1,trust:1,fuel:2},'Ranjenike preuzima selo iza brda. Vodič ostaje na brodu.'),
 O('Podijeli kartu prolaza',{fuel:2,parts:1},'Tri kolone već kreću našim tragom. Možda će stići prije kiše.')]),
 E('Dalekovod','salvage',3,0,'Kablovi se protežu od jedne planine do druge. Na kraju svakog visi po jedan vojni dron. Svi su okrenuti prema hrastu.',[
 O('Skini zavojnice',{hp:-10,reactor:1},'Po trupu tuče grad. Prvi put poslije zime reaktor puni sve ćelije odjednom.'),
 O('Prodaj podatke izviđačima',{parts:4},'Dobijamo ploče za oplatu i savjet da ne letimo iznad krošnji.')]),
 E('Gvozdeni obruč','battle',1,2,'Straža zatvara obruč oko posljednjeg sela u šumi. Ako ga probiješ, seljani će nam otvoriti put do svetilišta.',[]),
 E('Kuća od gline','trade',0,1,'Domaćin ima toplu peć i radio koji hvata jučerašnje vijesti. Pita nas koliko smo noći proveli bez sna.',[
 O('Ostani uz vatru',{fuel:-1,morale:2,hp:18,trust:1},'Zaspala sam na tvom ramenu. Mogao si me probuditi. Drago mi je što nisi.'),
 O('Ponesi zalihe',{parts:2,fuel:2},'Ostavljamo radio da praznoj sobi najavljuje jučerašnje sunce.')]),
 E('Plavi godovi','relic',1,1,'Munja je rasjekla granu. Prisloni je uz uho. Čuješ li kako se glas mijenja dok prstom prelaziš s jednog goda na drugi?',[]),
 E('Most u magli','salvage',4,0,'Ispod kamenog mosta leži prevrnuta putujuća radionica. O zadnju osovinu okačeno je manastirsko zvono.',[
 O('Sastavi ploče za trup',{armor:1,parts:-2},'Nova oplata nalegla je na našu kao da je oduvijek tu.'),
 O('Vrati zvono manastiru',{morale:1,parts:3},'Monah nam daje ključ radionice. Za nama zvoni sve dok ne preletimo prevoj.')]),
 E('Sto košnica','trade',2,1,'Pod staklom stoji posljednjih sto košnica u dolini. Vlasnica nas moli da matice prenesemo do sela. Za ostale joj, kaže, treba još jedan brod.',[
 O('Prevezi matice u selo',{fuel:-1,parts:5,morale:1},'Domaćin podiže kapu da oslušne. Kaže da je već zaboravio kako zvuči livada.'),
 O('Kupi gorivo za let',{parts:-1,fuel:3},'Na dnu kanistera nalazimo zalijepljenu poruku. „Ako se predomislite, čekam do zore.“'),
 O('Pokaži joj divlji roj',{trust:1,morale:1},'Vlasnica dugo gleda kroz prozor. Pita nas koliko bi koštalo da otvori sve te košnice.')]),
 E('Šumska pošta','rescue',0,0,'Na napuštenoj stanici neko je ostavio vreću pisama i kutiju rezervnih baterija. Poštar ispod klupe steže uganuti članak. Traži da ga odvezemo do sela.',[
 O('Preuzmi njegovu smjenu',{fuel:-1,crew:1,trust:1},'Pisma ubacujemo u dimnjake. Poštar crta prečice na našoj karti i ostaje da nam ih pokaže.'),
 O('Odvezi ga do sela',{parts:2,fuel:1},'U selu nas čekaju djeca i kolica za poštu. Baterije su naše za trud.')])
 ],[
 E('Noćna straža','battle',3,0,'Bijela flota stiže po dezertere. Iz njihove barake neko šalje stari znak moje čete. Dvije kratke pauze, pa tri duga tona.',[]),
 E('Glas ispod leda','rescue',0,1,'Sonda bilježi tri otkucaja u minuti. U kapsuli ispod leda neko čeka buđenje još od prošlog rata.',[
 O('Zagrij kapsulu',{fuel:-1,crew:1,trust:1,morale:1},'Pilotkinja traži da vidi nebo. Ustupamo joj mjesto za komandama.'),
 O('Pozovi spasioce',{parts:3,fuel:1},'Pratimo svjetla na ledu sve dok ne stignu do kapsule.')]),
 E('Sjeverna pijaca','trade',2,0,'Na pijaci bogatih prvi put poslije rata vidim svježu jabuku. Košta skoro koliko i servis cijelog broda.',[
 O('Servisiraj brod',{parts:-3,hp:42},'Zamijenili su nam čak i brisače. Na planeti skoro više nema kiše.'),
 O('Kupi jabuku za Miru',{parts:-2,trust:2,morale:2},'Mira je dijeli na tanke kriške. Sjemenke ostavlja na sunčanom dijelu komandne table.'),
 O('Prodaj kartu šume',{parts:4,morale:-1},'Trgovac zaokružuje položaj sela. Kasno je da se predomislim.')]),
 E('Jezgro glečera','relic',4,2,'Led čuva ono što bogovi zaborave. Uzmi taj uzorak sa samog dna. Reci mi kako je jabuka stigla od jednog proljeća do drugog.',[]),
 E('Bijeli hangar','salvage',3,0,'Pod snijegom su dvije letjelice iz moje bivše eskadrile. Prepoznajem brojeve na repu. Posada ćuti.',[
 O('Prenesi nišanski modul',{attack:1,morale:-1},'Stari sistem još pamti moj glas. Posada izbjegava moj pogled.'),
 O('Vrati oznake porodicama',{morale:2,parts:3},'Prvi put poslije dvadeset godina zovem te ljude njihovim imenima.')]),
 E('Posljednji trajekt','trade',4,1,'Trajekt ne može kroz led. Na pramcu je čovjek s trubom, u kaputu tankom kao papir. Znam tu melodiju.',[
 O('Razbij led pramcem',{hp:-8,fuel:3,parts:4,trust:1},'Svira nam dok razmičemo led. Poslije dugo pjevušimo istu pjesmu.'),
 O('Zatraži pomoć luke',{fuel:2},'Lučki tegljač skreće prema nama. Kapetan nam dobacuje dva kanistera.')]),
 E('Slijepi prozor','salvage',1,1,'U stanici za praćenje polarne svjetlosti prozori su zaleđeni iznutra. Iza posljednjeg je nečiji crtež našeg broda. Čak je i tvoj šal na vjetru.',[
 O('Sačuvaj staklo za Miru',{hp:-6,trust:1,parts:3},'Na poleđini je datum od prije tri vijeka. Ostavljamo staklo u kabini, između naših ležajeva.'),
 O('Otopi staklo za oplatu',{hp:26},'Prvi put na palubi vidimo kako nam polarno svjetlo prelazi preko cipela.')]),
 E('Glasovi na ledu','rescue',0,0,'Pukotina je prepolovila naselje. S jedne strane su djeca, s druge roditelji. Obje grupe traže vezu u isto vrijeme.',[
 O('Postavi radio-relej',{parts:-2,crew:1,morale:2,trust:1},'Na oba kraja roditelji istovremeno počnu da pjevaju. Njihova vezistkinja polazi s nama do sljedećeg predajnika.'),
 O('Prevezi porodice',{fuel:-1,hp:20,parts:3},'Spajamo ih na čvrstom ledu. Poslije posljednjeg leta ljudi nam pomažu oko napukle oplate.'),
 O('Ustupi svoju frekvenciju',{morale:1},'Dva sata letimo uz uspavanke na svim jezicima sjevera.')])
 ],[
 E('Crni bazar','trade',2,3,'Prije nego što mi dođeš u posjetu, uzmi nešto za uspomenu. Tvoji su ljudi već platili.',[
 O('Uzmi zlatne ploče',{parts:6,morale:-1},'Svaka ploča nosi ugravirano ime jednog člana posade.'),
 O('Odbij poklon',{morale:1,trust:1},'Mira mi steže šaku. Svi odrazi istovremeno zatvaraju oči.')]),
 E('Zadnji vrt','rescue',0,1,'Neko je posadio vrt na krovu škole. Mogu da im ostavim filtere ili da im ponudim prevoz do zaleđa.',[
 O('Ostavi filtere',{parts:-2,trust:1,morale:2,crew:1},'Učiteljica se ukrcava s jednim koferom. Unutra je stotinu kesica sjemena.'),
 O('Prevezi ih',{fuel:-1,hp:28,trust:1},'U zaleđu nam krpe trup. Djeca su s prozora nacrtala put do oltara.'),
 O('Označi vrt na karti',{parts:2},'Jedna zelena tačka usred crnila.')]),
 E('Pukotina','relic',1,2,'Odlomio se komad kamena. Ispod njega je nešto što su moji prekrili prije prvog ciklusa. Miro, pokaži mi opet tu šaku.',[]),
 E('Odraz flote','battle',4,0,'Na drugoj strani jezera vidim svoj brod, a iza njega čitavu flotu. Iz slušalica dopire moj glas koji izdaje naredbu za napad.',[]),
 E('Plutajući dok','salvage',3,0,'Posljednja servisna bova prije oltara ima energije za još samo jednu popravku. Na ekranu treperi spisak radova.',[
 O('Zakrpaj trup',{hp:35},'Pritisak je stabilan. Mogu opet da otvorim kabine na krmi.'),
 O('Pojačaj napad',{attack:1},'Računar javlja da smo spremni. Volio bih da je u pravu.'),
 O('Pojačaj reaktor',{reactor:1},'Svjetla na palubi gore mirno kao svijeće.')]),
 E('Kapela na vodi','trade',4,1,'Na zidu kapele ljudi su zapisali šta bi doručkovali kad bi znali da će sutra svanuti. Ja sam napisala rižu.',[
 O('Dopiši svoje ime',{trust:1,morale:2},'Čitam tvoje ime kao da sam ga prvi put čula.'),
 O('Vrati se u radionicu',{hp:18,parts:3},'Ispod tvoje stolice ostavljam zdjelicu. Za svaki slučaj.')]),
 E('Dva svjetionika','salvage',3,0,'Jedan svjetionik pokazuje prolaz kroz stijene. Drugi treperi pola sekunde ranije. Posada traži da ugasim jedan od njih prije nego udarimo u hrid.',[
 O('Prati prvi bljesak',{hp:-10,parts:6},'Prolazimo tik uz stijenu. Odraz nestaje. Pod njim je sanduk pun zupčanika.'),
 O('Spusti se do čamaca',{fuel:-1,hp:26,morale:1},'Ribari nam pokazuju pravu obalu. Dok nam krpe oplatu, odvlačimo čamce u plićak.'),
 O('Sačekaj da svane',{fuel:1},'Dok čekamo, prebacujemo preostalo gorivo iz pomoćnog čamca. Sunce polako briše lažnu obalu.')]),
 E('Prazna stolica','trade',2,3,'U mojoj trpezariji svako dobije jedno mjesto više. Na njega možeš pozvati nekoga ko ti nedostaje. Za tebe ću probati da nađem cijelu četu.',[
 O('Traži njihova imena',{parts:4,morale:1},'Na svakoj pločici je po jedno ime. Nosim ih na brod. Sutra ću ih pročitati naglas.'),
 O('Ponudi mjesto Miri',{trust:1,morale:2},'Mira privuče stolicu. Pojedemo večeru u tišini dok Narcissus uzalud postavlja još dvadeset tanjira.')])
 ]
];
const endings=[
 ['Šesto proljeće','Spuštam dlan. Perun pušta saksiju. Bijela svjetlost proguta obalu prije nego što glina udari o kamen. Zatim, na trenutak, začujem nešto tiho. Možda prve kapi kiše. Možda samo šum na ugašenoj vezi.'],
 ['Još jedno jutro','Gasim prsten. Perun ostaje na obali, sitan u retrovizoru. Od tri grada kojima smo poslali poziv, jedan još odgovara. Mira razvezuje drugu vreću riže. „Vratili smo se“, kaže. „Sad je tvoja.“'],
 ['Čuvari sjemena','Mira utisne četiri zapisa u prsten i okrene ga prema nebu. Perun zagrabi iz saksije. Hiljade zrna u opnama od svjetlosti polete mu iz ruke. Šesti ciklus počinje negdje među zvijezdama. Ova Zemlja ostaje nama.']
];

// Private conversations on the bridge. Each answer costs nothing.
function personalExchange(ch,trust=0){
 const close=trust>=3;
 const reply=(label,answer,delta)=>({label,answer,delta});
 switch(ch){
 case 0:return {
  intro:trust>0?'Vidjela sam šta si uradio za one ljude. Sad me zanima zašto na čitavom brodu nemaš nijednu fotografiju.':'Kad sam se ukrcala, tražila sam po kabini neku tvoju fotografiju. Da vidim kome sam se povjerila. Zašto su svi okviri prazni?',
  replies:[
   reply('Okreni okvir kraj prozora.','Tu si. Dječak u prevelikom kaputu, s ušima punim pijeska. I ti si dolazio na Jadran. Mogu li ostaviti sliku ovako?',{trust:1}),
   reply('Čuvam ih za novu posadu.','Onda ih skini sa zida i pozovi ljude iz smjene. Imam aparat. I deset sekundi da utrčim u kadar.',{morale:1})
  ]
 };
 case 1:return {
  intro:close?'Evo, prisloni obraz uz staklo pored mene. Svaki put kad grmi zamišljam da more udara u mol. Šta ti čuješ?':'Odmalena brojim sekunde između munje i groma. Znam koliko je oluja daleko. Šta ti radiš dok čekaš?',
  replies:[
   reply('Slušam kako dišeš.','Sad ću zaboraviti do kojeg sam broja stigla. Hajde, ostani tu do sljedeće munje. Počećemo zajedno.',{trust:1}),
   reply('Osluškujem rad motora.','Onda si i ti čuo da jedan preskače. Dodaj mi ključ iz fioke. Otac mi je davao da ovo radim još dok sam stajala na stolici.',{hp:12})
  ]
 };
 case 2:return {
  intro:close?'Ako se led ikad otopi, svi ti glasovi odjednom će izaći na slobodu. Koji bi ti među njima prepoznao i zatvorenih očiju?':'U arhivu svako ima pravo da sačuva jedan zvuk. Ja bih sačuvala onaj čas kad se začuje ključ u vratima i znaš da se neko vratio. A ti?',
  replies:[
   reply('Pjesmu svoje čete.','Znam početak. Nauči me ostatak, pa da ih bar večeras čuješ iz drugih grla.',{morale:2}),
   reply('Tvoj glas kad misliš da spavam.','Dakle, čuo si. Dobro. Onda ću ti jednom reći i dok me gledaš. Volim te, Johne.',{trust:1})
  ]
 };
 default:return {
  intro:close?'Na tvom ugovoru ostala je ona mrlja od mastila. Toliko me bilo strah da ćeš me pitati zašto mi se trese ruka. Jesi li primijetio?':'Otkako smo napustili led, razgovaraš sa mnom samo preko radija. Mogu li ti nekako vratiti povjerenje?',
  replies:[
   reply(close?'I meni se tresla.':'Reci mi čega se najviše bojiš.',close?'Daj mi ruku. Vidiš kako smo sad mirni? Još bih malo ovako, prije nego što sletimo.':'Da ćeš otići do prstena sam zato što misliš da me tako štitiš. Dozvoli mi da stanem pored tebe.',{trust:1}),
   reply('Hoću da posada zna sve.','U redu. Otvori vezu sa svim kabinama. Ja ću im reći. Molim te samo da ostaneš tu dok govorim.',{morale:2})
  ]
 };
 }
}

function endingCoda(index,trust=0,rep=[]){
 if(!Number.isInteger(index)||index<0||index>=endings.length)return '';
 const highest=Math.max(0,...rep),ally=highest>0?rep.indexOf(highest):5;
 const voices=[
  ['Izgubljeni prozivaju sve koje su pronašli.','Pagani pod hrastom pjevaju u četiri glasa.','Na pijaci Elite neko dijeli jabuke.','Vojska posljednji put svira povečerje.','Sa zvonika se čuje dječiji smijeh.','Iz luke se javlja usamljeni svjetioničar.'],
  ['Izgubljeni su donijeli zdjele.','Pagani su založili vatru.','Trgovci Elite prvi put dijele vodu besplatno.','Vojska je otvorila poljsku kuhinju.','Hrišćani nam donose hljeb iz manastira.','Prvi gosti već silaze na mol.'],
  ['Izgubljeni prvoj zvijezdi daju ime svog sela.','Pagani sade hrast u dvorištu škole.','Elita otključava posljednji staklenik.','Vojska nam ustupa opservatoriju.','Hrišćani zvone dok posljednje zrno ne iščezne.','U luci se pale svjetla.']
 ];
 const moments=trust>=3?
  ['Na kraju snimka čuje se kako Mira i ja zajedno brojimo sekunde do groma.','Mira mi ispod stola bosom nogom grije stopala.','U Perunovu saksiju Mira i ja sadimo prvu sjemenku.']:
  ['Na kraju snimka Mira izgovara moje ime.','Mira uzima kutlaču. Na mene je red da perem suđe.','Mira čuva praznu saksiju na prozoru.'];
 return (index===0?'Na posljednjoj frekvenciji ostaje snimak. ':'')+voices[index][ally]+' '+moments[index];
}
