import type { WhatIfQuestion } from '../../questions/question.model';

export const WHAT_IF_QUESTIONS: readonly Readonly<WhatIfQuestion>[] = [
  {
    id: 'W01',
    kind: 'what-if',
    category: 'black-holes',
    difficulty: 3,
    prompt: 'Dwie czarne dziury krążą wokół siebie po coraz ciaśniejszej orbicie. Co wydarzy się w momencie zderzenia?',
    explanation:
      'Czarne dziury łączą się w jeden większy obiekt, którego masa jest jednak mniejsza od sumy mas początkowych. Brakująca część masy zostaje zamieniona w czystą energię i ucieka jako fale grawitacyjne.',
    source: 'https://www.ligo.caltech.edu/page/what-are-gw',
    scenario: 'binary-merger',
    params: { variant: 'bh-bh' },
    options: [
      'Odbijają się od siebie i rozlatują w przeciwnych kierunkach',
      'Łączą się w jedną, lżejszą niż suma ich mas, a różnica ucieka jako fale grawitacyjne',
      'Rozrywają się nawzajem na chmurę gorącego gazu i znikają',
      'Zatrzymują się w miejscu i tworzą stabilną podwójną gwiazdę',
    ],
    correctIndex: 1,
    theory:
      'Gdy dwie czarne dziury zbliżają się do siebie, ich ruch marszczy samą przestrzeń niczym kamień wrzucony do stawu. W ułamku sekundy zlewają się w jeden obiekt, a część ich masy zamienia się w energię zgodnie ze słynnym wzorem Einsteina. Podczas pierwszego wykrytego zderzenia w 2015 roku w fale grawitacyjne zamieniła się masa aż 3 Słońc w zaledwie ułamku sekundy. Przez tę krótką chwilę zderzenie wyzwoliło więcej mocy niż wszystkie gwiazdy w widzialnym Wszechświecie razem wzięte.',
  },
  {
    id: 'W02',
    kind: 'what-if',
    category: 'stars',
    difficulty: 4,
    prompt: 'Dwie niezwykle gęste gwiazdy neutronowe zbliżają się po spirali i zderzają ze sobą. Co powstaje w wyniku tej kolizji?',
    explanation:
      'Zderzenie gwiazd neutronowych wywołuje wybuch zwany kilonową, któremu towarzyszą fale grawitacyjne i wyrzut gęstej materii. W tych ekstremalnych warunkach powstają ciężkie pierwiastki, takie jak złoto i platyna.',
    source: 'https://www.ligo.caltech.edu/page/press-release-gw170817',
    scenario: 'binary-merger',
    params: { variant: 'ns-ns' },
    options: [
      'Wybuch kilonowej, w którym powstają ciężkie pierwiastki, na przykład złoto',
      'Supernowa typu Ia, która rozrywa obie gwiazdy bez śladu',
      'Natychmiastowa czarna dziura, która pochłania całą materię bez żadnego błysku',
      'Wybuch nowej klasycznej, po którym obie gwiazdy krążą dalej nienaruszone',
    ],
    correctIndex: 0,
    theory:
      'Gwiazdy neutronowe są tak gęste, że kostka cukru ich materii ważyłaby na Ziemi około miliarda ton. Kiedy dwie takie gwiazdy się zderzają, wyrzucają w kosmos chmurę bogatą w neutrony, z której błyskawicznie powstają najcięższe atomy. Według szacunków dla zderzenia zaobserwowanego w 2017 roku mogło ono wytworzyć złoto o masie kilku, a nawet kilkunastu planet takich jak Ziemia. Duża część złota w biżuterii na naszej planecie pochodzi prawdopodobnie właśnie z dawnych kilonowych.',
  },
  {
    id: 'W03',
    kind: 'what-if',
    category: 'black-holes',
    difficulty: 2,
    prompt: 'Zwykła gwiazda zbliża się zbyt mocno do supermasywnej czarnej dziury o masie kilku milionów Słońc, takiej jak ta w centrum Drogi Mlecznej. Co się z nią stanie?',
    explanation:
      'Różnica przyciągania między bliższą i dalszą stroną gwiazdy rozciąga ją w długi strumień gazu — to zjawisko nazywa się rozerwaniem pływowym. Część materii opada po spirali na czarną dziurę, rozgrzewa się i wywołuje potężny rozbłysk.',
    source: 'https://science.nasa.gov/universe/black-holes/',
    scenario: 'tidal-disruption',
    options: [
      'Zostaje połknięta w całości bez żadnego śladu światła',
      'Odbija się od horyzontu zdarzeń jak piłka od ściany',
      'Zostaje rozerwana w długi strumień materii i wywołuje jasny rozbłysk',
      'Zamienia się w lodową kometę krążącą wokół czarnej dziury',
    ],
    correctIndex: 2,
    theory:
      'Przyciąganie czarnej dziury rośnie tak gwałtownie, że działa znacznie silniej na bliższą stronę gwiazdy niż na jej drugą połowę. Ta różnica rozciąga gwiazdę w cienką wstęgę gazu, co astronomowie nazywają żartobliwie spaghettyfikacją. Mniej więcej połowa tej materii zostaje wyrzucona w kosmos, a reszta wpada w wir wokół czarnej dziury i rozgrzewa się do milionów stopni. Taki rozbłysk potrafi świecić jaśniej niż miliard Słońc przez kilka miesięcy.',
  },
  {
    id: 'W04',
    kind: 'what-if',
    category: 'solar-system',
    difficulty: 3,
    prompt: 'Pewien księżyc stopniowo zacieśnia orbitę i przekracza granicę Roche’a swojej planety. Jaki będzie skutek?',
    explanation:
      'Poniżej granicy Roche’a siły pływowe planety stają się silniejsze niż własna grawitacja księżyca. Księżyc rozpada się na niezliczone odłamki, które z czasem rozkładają się w pierścień wokół planety.',
    source: 'https://science.nasa.gov/saturn/facts/',
    scenario: 'tidal-disruption',
    params: { variant: 'moon-ring' },
    options: [
      'Księżyc gwałtownie przyspiesza i ucieka poza układ planetarny',
      'Rozpada się na odłamki i tworzy pierścień wokół planety',
      'Łagodnie ląduje na powierzchni planety w jednym kawałku',
      'Zaczyna się obracać w przeciwną stronę bez żadnych pęknięć',
    ],
    correctIndex: 1,
    theory:
      'Każdy duży obiekt utrzymuje swój kształt dzięki własnemu przyciąganiu, ale bardzo blisko planety silniejsze stają się siły rozciągające. Granica, poniżej której grawitacja planety wygrywa z własną grawitacją księżyca, nosi nazwę granicy Roche’a. Gdyby nasz Księżyc zbliżył się do Ziemi na mniej niż około 18 000 kilometrów, rozpadłby się w gruz. Z jego szczątków powstałby spektakularny pierścień, podobny do pierścieni Saturna.',
  },
  {
    id: 'W05',
    kind: 'what-if',
    category: 'solar-system',
    difficulty: 2,
    prompt: 'Krucha kometa przelatuje bardzo blisko masywnego Jowisza. Co najprawdopodobniej wydarzy się z jej jądrem?',
    explanation:
      'Potężna grawitacja Jowisza rozrywa słabo spojone jądro komety na łańcuch mniejszych fragmentów. Odłamki mogą następnie uderzać w planetę jeden po drugim, jak stało się z kometą Shoemaker-Levy 9.',
    source: 'https://science.nasa.gov/solar-system/comets/p-shoemaker-levy-9/',
    scenario: 'tidal-disruption',
    params: { variant: 'comet-planet' },
    options: [
      'Kometa zamarza na twardą skałę i staje się nowym księżycem Jowisza',
      'Jej lód natychmiast zamienia się w metaliczne jądro',
      'Rozpada się na szereg fragmentów, które mogą kolejno uderzyć w planetę',
      'Przelatuje przez środek Jowisza i wychodzi nienaruszona z drugiej strony',
    ],
    correctIndex: 2,
    theory:
      'Komety to luźne bryły lodu, pyłu i kamieni, więc łatwo pękają pod wpływem silnej grawitacji wielkich planet. W 1992 roku Jowisz rozerwał kometę Shoemaker-Levy 9 na ponad 20 kawałków ułożonych jak sznur pereł. Dwa lata później te fragmenty uderzały w atmosferę Jowisza z prędkością około 216 000 kilometrów na godzinę. Największe ciemne ślady po wybuchach dorównywały rozmiarami całej Ziemi i było je widać nawet przez małe teleskopy.',
  },
  {
    id: 'W06',
    kind: 'what-if',
    category: 'stars',
    difficulty: 2,
    prompt: 'Bardzo masywnej gwieździe kończy się paliwo termojądrowe w jej jądrze. Co dzieje się w kolejnych chwilach?',
    explanation:
      'Gdy w jądrze przestają zachodzić reakcje dostarczające energii, nic nie równoważy już grawitacji i jądro zapada się w ułamku sekundy, wywołując potężną eksplozję supernowej. Zewnętrzne warstwy zostają odrzucone, a w środku zostaje gwiazda neutronowa lub czarna dziura.',
    source: 'https://science.nasa.gov/universe/stars/',
    scenario: 'stellar-collapse',
    params: { variant: 'core-collapse' },
    options: [
      'Jądro zapada się, dochodzi do wybuchu supernowej i powstaje gwiazda neutronowa lub czarna dziura',
      'Gwiazda powoli stygnie i zamienia się w gazowego olbrzyma takiego jak Jowisz',
      'Rozpada się spokojnie na kilkanaście planet skalistych',
      'Zaczyna świecić na niebiesko i żyje dziesięć razy dłużej niż wcześniej',
    ],
    correctIndex: 0,
    theory:
      'Przez miliony lat masywna gwiazda utrzymuje równowagę między przyciąganiem grawitacji a parciem gorącego wnętrza. Gdy w jądrze powstaje żelazo, reakcje nie dostarczają już energii i grawitacja wygrywa w mgnieniu oka. Jądro zapada się w mniej niż 1 sekundę, a odbita fala uderzeniowa rozrywa resztę gwiazdy w wybuchu supernowej. Taki wybuch rozrzuca w kosmosie pierwiastki potrzebne do budowy nowych planet i życia.',
  },
  {
    id: 'W07',
    kind: 'what-if',
    category: 'stars',
    difficulty: 4,
    prompt: 'Węglowo-tlenowy biały karzeł w układzie podwójnym ściąga materię z pobliskiej gwiazdy, aż zbliży się do swojej masy krytycznej. Co się wtedy dzieje?',
    explanation:
      'Gdy masa białego karła zbliża się do granicy Chandrasekhara, czyli około 1,4 masy Słońca, w jego wnętrzu zapala się niekontrolowana fuzja węgla i tlenu. Dochodzi do wybuchu supernowej typu Ia, który całkowicie niszczy gwiazdę bez pozostawienia zwartego jądra.',
    source: 'https://science.nasa.gov/universe/stars/types/',
    scenario: 'stellar-collapse',
    params: { variant: 'type-ia' },
    options: [
      'Zapada się w czarną dziurę o masie około 1,4 masy Słońca',
      'Wybucha jako supernowa typu Ia, która całkowicie niszczy białego karła',
      'Wybucha jako nowa klasyczna, odrzuca cienką warstwę wodoru i przetrwa nienaruszony',
      'Zapada się w gwiazdę neutronową, wywołując supernowę z kolapsu jądra',
    ],
    correctIndex: 1,
    theory:
      'Biały karzeł to gęsta pozostałość po gwieździe podobnej do Słońca, która nie potrafi utrzymać ciężaru większego niż około 1,4 masy Słońca. Gdy zbierze za dużo gazu od sąsiadki, jego wnętrze rozgrzewa się i wybucha jak gigantyczna bomba termojądrowa. Eksplozja nie zostawia po sobie żadnej gwiazdy neutronowej ani czarnej dziury, tylko rozszerzającą się chmurę żelaza i innych pierwiastków. Ponieważ takie wybuchy osiągają bardzo podobną jasność maksymalną, astronomowie używają ich do mierzenia odległości do galaktyk oddalonych o miliardy lat świetlnych.',
  },
  {
    id: 'W08',
    kind: 'what-if',
    category: 'stars',
    difficulty: 1,
    prompt: 'Za około 5 miliardów lat w jądrze Słońca skończy się wodór. Jaki los czeka naszą gwiazdę?',
    explanation:
      'Słońce jest za lekkie na wybuch supernowej, dlatego najpierw spuchnie do rozmiarów czerwonego olbrzyma. Potem odrzuci zewnętrzne warstwy jako mgławicę planetarną, a w środku pozostanie stygnący biały karzeł.',
    source: 'https://science.nasa.gov/sun/facts/',
    scenario: 'stellar-collapse',
    params: { variant: 'planetary-nebula' },
    options: [
      'Wybuchnie jako supernowa i zamieni się w czarną dziurę',
      'Skurczy się natychmiast do rozmiarów Księżyca i zniknie',
      'Rozpadnie się na dwie mniejsze gwiazdy krążące wokół siebie',
      'Spuchnie w czerwonego olbrzyma, odrzuci mgławicę planetarną i zostanie białym karłem',
    ],
    correctIndex: 3,
    theory:
      'Słońce ma za małą masę, by zakończyć życie spektakularną supernową lub zamienić się w czarną dziurę. Gdy wyczerpie wodór w centrum, jego zewnętrzne warstwy rozszerzą się ponad 100 razy, pochłaniając Merkurego i Wenus. Następnie gwiazda delikatnie zdmuchnie swoją otoczkę, tworząc świecącą mgławicę planetarną, a w centrum zostanie biały karzeł wielkości Ziemi. Ten gorący rdzeń będzie powoli stygł przez biliony lat.',
  },
  {
    id: 'W09',
    kind: 'what-if',
    category: 'solar-system',
    difficulty: 3,
    prompt: 'Wyobraź sobie, że Jowisz zyskuje około 80 razy więcej masy w postaci wodoru. Czym wtedy się stanie?',
    explanation:
      'Przy masie około 80 mas Jowisza ciśnienie i temperatura w jego wnętrzu wystarczą do trwałego zapłonu fuzji wodoru. Planeta przekształciłaby się w małą gwiazdę zwaną czerwonym karłem.',
    source: 'https://science.nasa.gov/jupiter/facts/',
    scenario: 'stellar-collapse',
    params: { variant: 'ignition', body: 'jupiter' },
    options: [
      'Zostanie po prostu większą i chłodniejszą planetą gazową',
      'W jego jądrze zapali się fuzja wodoru i stanie się czerwonym karłem',
      'Rozpadnie się pod własnym ciężarem na pas komet',
      'Zamieni się natychmiast w czarną dziurę o masie Słońca',
    ],
    correctIndex: 1,
    theory:
      'Jowisz składa się głównie z wodoru i helu, podobnie jak Słońce, ale brakuje mu masy do rozpalenia jądra. Gdyby dorzucić mu około 80 razy więcej gazu, grawitacja ścisnęłaby jego środek do milionów stopni. Wtedy atomy wodoru zaczęłyby łączyć się w hel, a Jowisz zacząłby świecić własnym światłem jako czerwony karzeł. Takie małe gwiazdy są tak oszczędne z paliwem, że potrafią świecić nawet przez bilion lat.',
  },
  {
    id: 'W10',
    kind: 'what-if',
    category: 'solar-system',
    difficulty: 1,
    prompt: 'Co by się stało z Ziemią, gdyby Słońce nagle zniknęło z Układu Słonecznego?',
    explanation:
      'Zarówno światło, jak i zmiana pola grawitacyjnego biegną z prędkością światła, więc przez około 8 minut i 20 sekund nic na Ziemi się nie zmieni. Dopiero potem zgaśnie niebo, a Ziemia poleci prosto po stycznej do dawnej orbity.',
    source: 'https://science.nasa.gov/sun/facts/',
    scenario: 'orbit-change',
    params: { variant: 'central-disappearance' },
    options: [
      'Ziemia natychmiast zatrzymałaby się w miejscu w ułamku sekundy',
      'Ziemia natychmiast poleciałaby w stronę Jowisza, ale światło zgasłoby później',
      'Przez około 8 minut i 20 sekund nic się nie zmieni, a potem Ziemia poleci po stycznej',
      'Ziemia krążyłaby po tej samej orbicie jeszcze przez cały rok',
    ],
    correctIndex: 2,
    theory:
      'W fizyce żadna informacja ani oddziaływanie nie podróżuje szybciej niż światło w próżni. Słońce leży około 150 milionów kilometrów od nas, więc zarówno jego ostatnie promienie, jak i „wiadomość” o zniknięciu grawitacji dotarłyby do Ziemi dopiero po 8 minutach i 20 sekundach. W tej samej chwili na niebie zapadłaby noc, a nasza planeta przestałaby zakręcać wokół pustego środka i pomknęła prosto w kosmos. Bez ogrzewania powierzchnia oceanów zamarzłaby po kilku tygodniach, choć głęboko pod lodem woda pozostałaby ciekła przez miliardy lat.',
  },
  {
    id: 'W11',
    kind: 'what-if',
    category: 'earth-moon',
    difficulty: 2,
    prompt: 'Co stałoby się z ziemskimi oceanami i nocnym niebem, gdyby Księżyc nagle zniknął?',
    explanation:
      'Pływy oceaniczne nie zniknęłyby całkowicie, lecz osłabły do około jednej trzeciej obecnej wysokości, ponieważ nadal działałoby Słońce. Noce stałyby się znacznie ciemniejsze, a w bardzo długiej skali czasu oś obrotu Ziemi mogłaby się mocniej wahać.',
    source: 'https://science.nasa.gov/moon/tides/',
    scenario: 'orbit-change',
    params: { variant: 'tidal-shift' },
    options: [
      'Pływy oceaniczne ustałyby całkowicie do zera w całym świecie',
      'Wszystkie oceany wylałyby się na lądy w ciągu jednej godziny',
      'Pływy osłabłyby do około jednej trzeciej, a noce stałyby się wyraźnie ciemniejsze',
      'Ziemia przestałaby się obracać wokół własnej osi',
    ],
    correctIndex: 2,
    theory:
      'Księżyc odpowiada za większą część przypływów i odpływów, ale Słońce także przyciąga ziemskie oceany. Bez Księżyca pływy zmalałyby do około 33 procent dzisiejszej siły, co zmieniłoby życie w strefach przybrzeżnych. Noce byłyby o wiele ciemniejsze, ponieważ w pełnię Księżyc jest najjaśniejszym obiektem nocnego nieba. W skali milionów lat brak Księżyca osłabiłby też stabilizację nachylenia osi Ziemi, co sprzyjałoby większym wahaniom klimatu.',
  },
  {
    id: 'W12',
    kind: 'what-if',
    category: 'exploration',
    difficulty: 1,
    prompt: 'Satelita na niskiej orbicie okołoziemskiej wyłącza silniki i zaczyna stopniowo hamować w rzadkiej górnej atmosferze. Jak wygląda jego dalszy lot?',
    explanation:
      'Opór resztkowej atmosfery stale odbiera satelicie energię, więc jego tor zwija się w coraz niższą spiralę. W gęstszych warstwach powietrza statek rozgrzewa się i w większości spala, zamiast spaść pionowo w dół.',
    source: 'https://www.esa.int/Space_Safety/Space_Debris/Reentry_and_collision_avoidance',
    scenario: 'orbit-change',
    params: { variant: 'spiral-infall' },
    options: [
      'Zatrzymuje się w miejscu i spada pionowo jak upuszczony kamień',
      'Okrąża Ziemię po coraz ciaśniejszej spirali i spala się w gęstszej atmosferze',
      'Odskakuje od atmosfery i ucieka na orbitę wokół Księżyca',
      'Wisi nieruchomo nad jednym punktem Ziemi aż do rozładowania baterii',
    ],
    correctIndex: 1,
    theory:
      'Nawet na wysokości 400 kilometrów wciąż unosi się bardzo rzadkie powietrze, które powoli hamuje satelity. Kiedy satelita traci energię, opada niżej, gdzie powietrze jest coraz gęstsze, więc jego droga przypomina zacieśniającą się spiralę. Wchodząc w atmosferę z prędkością około 28 000 kilometrów na godzinę, ściska powietrze przed sobą tak mocno, że rozgrzewa się ono do tysięcy stopni. Dlatego większość małych satelitów spala się wysoko nad ziemią niczym sztuczne meteory.',
  },
  {
    id: 'W13',
    kind: 'what-if',
    category: 'earth-moon',
    difficulty: 1,
    prompt: 'Planetoida o średnicy około 10 kilometrów uderza w Ziemię z kosmiczną prędkością. Jakie są skutki takiego zderzenia?',
    explanation:
      'Uderzenie wyzwala potężną falę uderzeniową, pożary i wyrzuca ogromne ilości pyłu oraz siarki do stratosfery. Pył na długo ogranicza dopływ światła słonecznego, wywołując globalne ochłodzenie zwane zimą impaktową.',
    source: 'https://science.nasa.gov/solar-system/asteroids/facts/',
    scenario: 'impact',
    params: { target: 'earth' },
    options: [
      'Globalna katastrofa z falą uderzeniową, chmurą pyłu i wieloletnim ochłodzeniem klimatu',
      'Lokalny krater o średnicy kilku kilometrów bez żadnego wpływu na resztę planety',
      'Planetoida w całości spala się w atmosferze i zamienia w nieszkodliwy deszcz',
      'Ziemia pęka na dwie równe części i przestaje istnieć',
    ],
    correctIndex: 0,
    theory:
      'Kamienna planetoida o średnicy 10 kilometrów uderza z prędkością około 20 kilometrów na sekundę i niesie niewyobrażalną energię. Zderzenie wyparowuje skały w miejscu upadku, wywołuje gigantyczne fale tsunami i zasypuje górną atmosferę gęstym pyłem. Podobny obiekt uderzył 66 milionów lat temu w rejon dzisiejszego półwyspu Jukatan, uwalniając energię miliardów bomb atomowych. Ciemność i chłód załamały wtedy łańcuchy pokarmowe, prowadząc do wyginięcia nieptasich dinozaurów.',
  },
  {
    id: 'W14',
    kind: 'what-if',
    category: 'exploration',
    difficulty: 2,
    prompt: 'Sonda kosmiczna przelatuje po odpowiednio dobranej trajektorii blisko Jowisza, który krąży wokół Słońca. Co zyskuje dzięki temu manewrowi?',
    explanation:
      'Sonda wykorzystuje asystę grawitacyjną: zakrzywia swój tor i przejmuje drobną część energii orbitalnej planety. Dzięki temu wyraźnie przyspiesza względem Słońca i zmienia kierunek lotu bez zużycia paliwa.',
    source: 'https://science.nasa.gov/learn/basics-of-space-flight/chapter4-1/',
    scenario: 'flyby',
    params: { variant: 'gravity-assist', primary: 'jupiter' },
    options: [
      'Zawsze zwalnia i zostaje uwięziona na orbicie wokół Jowisza',
      'Przyspiesza względem Słońca i zmienia kurs dzięki asyście grawitacyjnej',
      'Przelatuje dokładnie po linii prostej bez żadnej zmiany prędkości',
      'Traci łączność radiową na zawsze, ale nie zmienia swojej trajektorii',
    ],
    correctIndex: 1,
    theory:
      'Asysta grawitacyjna przypomina odbicie małej piłki tenisowej od nadjeżdżającego pociągu. Sonda zbliża się do ruchomej planety, jej grawitacja zakręca tor statku i oddaje mu odrobinę energii ruchu samej planety. Planeta zwalnia przy tym tak minimalnie, że nie da się tego nawet zmierzyć, natomiast sonda potrafi zyskać ponad 10 kilometrów na sekundę dodatkowej prędkości. Właśnie dzięki takim manewrom sondy Voyager mogły dotrzeć do granic heliosfery i dalej w przestrzeń międzygwiazdową bez gigantycznych zbiorników paliwa.',
  },
  {
    id: 'W15',
    kind: 'what-if',
    category: 'solar-system',
    difficulty: 1,
    prompt: 'Kometa zbliża się do Słońca, a potem zawraca i oddala się z powrotem w głąb Układu Słonecznego. W którą stronę skierowany jest jej warkocz?',
    explanation:
      'Ciepło Słońca uwalnia gaz i pył z jądra komety, a ciśnienie światła oraz wiatr słoneczny odpychają je na zewnątrz. Dlatego warkocz zawsze wskazuje kierunek od Słońca, nawet gdy kometa się od niego oddala.',
    source: 'https://science.nasa.gov/solar-system/comets/facts/',
    scenario: 'flyby',
    params: { variant: 'comet' },
    options: [
      'Zawsze ciągnie się dokładnie za kometą jak dym za samolotem',
      'Zawsze wskazuje w stronę Słońca, bo przyciąga go grawitacja',
      'Rośnie przy Słońcu i zawsze jest skierowany od Słońca, niezależnie od kierunku lotu',
      'Znika tuż przed zbliżeniem do Słońca i pojawia się dopiero za Neptunem',
    ],
    correctIndex: 2,
    theory:
      'W kosmosie nie ma powietrza, które rozwiewałoby ślad za lecącą kometą jak wiatr za biegnącym człowiekiem. Zamiast tego strumień cząstek i światła ze Słońca wypycha gaz oraz pył z komety prosto na zewnątrz układu. Oznacza to, że gdy kometa oddala się od Słońca, jej warkocz leci przed nią jak snop światła reflektora. Takie warkocze potrafią rozciągać się na ponad 100 milionów kilometrów, choć są rzadsze niż najlepsza ziemska próżnia laboratoryjna.',
  },
  {
    id: 'W16',
    kind: 'what-if',
    category: 'solar-system',
    difficulty: 2,
    prompt: 'Statek kosmiczny przelatuje przez płaszczyznę pierścieni Saturna w przerwie między głównymi pasmami. Na co napotyka po drodze?',
    explanation:
      'Pierścienie Saturna nie są litą tarczą, lecz niezwykle cienką warstwą luźnych bryłek lodu i skał z dużymi odstępami. Przy ostrożnym doborze miejsca przelotu sonda może przelecieć przez tę strefę bez zniszczenia, co zrobiła misja Cassini.',
    source: 'https://science.nasa.gov/saturn/facts/',
    scenario: 'flyby',
    params: { variant: 'ring-crossing' },
    options: [
      'Uderza w litą, grubą na tysiące kilometrów ścianę zamarzniętego lodu',
      'Mija bardzo cienką warstwę luźnych bryłek lodu i pyłu rozdzielonych pustą przestrzenią',
      'Wpada w gęstą chmurę lawy o temperaturze kilku tysięcy stopni',
      'Zostaje natychmiast wypchnięty w górę przez silny wiatr atmosferyczny',
    ],
    correctIndex: 1,
    theory:
      'Z daleka pierścienie Saturna wyglądają jak gładka płyta winylowa, ale w rzeczywistości to miliardy osobnych kawałków lodu wielkości od ziarenka piasku po mały dom. Choć sięgają nawet 282 000 kilometrów od planety, w głównych pierścieniach mają zwykle tylko około 10 metrów grubości. Gdyby zmniejszyć pierścienie do rozmiaru boiska piłkarskiego, byłyby kilkadziesiąt razy cieńsze od kartki papieru. Sonda Cassini wielokrotnie przelatywała przez rzadkie obszary pierścieni, używając głównej anteny jako tarczy przed drobnym pyłem.',
  },
  {
    id: 'W17',
    kind: 'what-if',
    category: 'galaxies-cosmology',
    difficulty: 2,
    prompt: 'Załóżmy, że za kilka miliardów lat Galaktyka Andromedy zderzy się z Drogą Mleczną. Co wydarzy się z gwiazdami obu galaktyk?',
    explanation:
      'Odległości między gwiazdami są tak ogromne, że bezpośrednie zderzenia gwiazd niemal w ogóle nie nastąpią. Grawitacja przemiesza oba dyski, wyciągnie pływowe ogony i połączy je w jedną wielką galaktykę eliptyczną. Według analizy danych z teleskopów Hubble i Gaia z 2025 roku szansa na takie zderzenie w ciągu 10 miliardów lat wynosi jednak tylko około 50%.',
    source: 'https://esahubble.org/news/heic2508/',
    scenario: 'galaxy-merger',
    options: [
      'Większość gwiazd zderzy się ze sobą i zniszczy w jednej wielkiej eksplozji',
      'Gwiazdy niemal się ze sobą nie zderzą, a obie galaktyki połączą się w galaktykę eliptyczną',
      'Galaktyki odbiją się od siebie jak kule bilardowe bez zmiany kształtu',
      'Obie galaktyki natychmiast zapadną się w jedną czarną dziurę',
    ],
    correctIndex: 1,
    theory:
      'Galaktyki są w zdecydowanej większości pustą przestrzenią, dlatego przenikają się niemal bez zderzeń pojedynczych gwiazd. Gdyby zmniejszyć Słońce do wielkości piłeczki pingpongowej, najbliższa sąsiednia gwiazda leżałaby ponad 1000 kilometrów dalej. Mimo to grawitacja obu galaktyk wyrzuci część gwiazd w długie wstęgi, a zderzające się obłoki gazu rozpalą falę narodzin nowych gwiazd. Po około 2 miliardach lat tańca powstanie jedna ogromna galaktyka eliptyczna, często nazywana Milkomedą.',
  },
  {
    id: 'W18',
    kind: 'what-if',
    category: 'galaxies-cosmology',
    difficulty: 3,
    prompt: 'Światło bardzo odległej galaktyki biegnie do nas dokładnie za masywną gromadą galaktyk. Jak zobaczymy ten odległy obiekt przez teleskop?',
    explanation:
      'Ogromna masa gromady zakrzywia przestrzeń i działa jak kosmiczna lupa zwana soczewką grawitacyjną. Obraz dalekiej galaktyki zostaje powiększony i rozciągnięty w jasne łuki, a przy idealnym ustawieniu w pierścień Einsteina.',
    source:
      'https://science.nasa.gov/mission/hubble/science/science-behind-the-discoveries/hubble-gravitational-lenses/',
    scenario: 'lensing',
    options: [
      'Odległa galaktyka jest całkowicie zasłonięta i nie da się jej zobaczyć w żaden sposób',
      'Jej światło rozciąga się w zakrzywione łuki albo pierścień Einsteina wokół gromady',
      'Widzimy ją w tym samym miejscu, tylko słabiej, bo gromada pochłania część jej światła',
      'Jej obraz zostaje silnie przesunięty ku fioletowi, ale zachowuje swój kształt',
    ],
    correctIndex: 1,
    theory:
      'Zgodnie z teorią względności Einsteina masa zakrzywia czasoprzestrzeń, przez co promienie światła uginają się wokół ciężkich obiektów. Masywna gromada galaktyk skupia światło z tła niczym gigantyczne szkło powiększające, tworząc wygięte łuki lub pełny pierścień. Dzięki temu zjawisku teleskopy potrafią dostrzec galaktyki świecące nawet 10 razy jaśniej, niż wynikałoby z ich samej odległości. Pozwala to również ważyć niewidoczną ciemną materię ukrytą w gromadach galaktyk.',
  },
  {
    id: 'W19',
    kind: 'what-if',
    category: 'galaxies-cosmology',
    difficulty: 3,
    prompt: 'Obserwujemy odległe galaktyki w rozszerzającym się Wszechświecie. Jak prędkość ich oddalania się zależy od odległości od nas?',
    explanation:
      'Ponieważ rozszerza się sama przestrzeń między gromadami galaktyk, im dalej znajduje się galaktyka, tym szybciej się od nas oddala.       Zależność tę opisuje prawo Hubble’a–Lemaître’a, a światło dalekich galaktyk ulega silniejszemu przesunięciu ku czerwieni.',
          source: 'https://science.nasa.gov/dark-energy/',
    scenario: 'expansion',
    options: [
      'Wszystkie galaktyki oddalają się dokładnie z tą samą prędkością',
      'Im bliższa galaktyka, tym szybciej ucieka od Ziemi',
      'Im dalsza galaktyka, tym szybciej się oddala, a jej światło bardziej czerwienieje',
      'Odległe galaktyki stoją w miejscu, a porusza się tylko Droga Mleczna',
    ],
    correctIndex: 2,
    theory:
      'Rozszerzanie Wszechświata przypomina rosnące ciasto z rodzynkami: im dalej leżą od siebie dwie rodzynki, tym więcej ciasta przybywa między nimi w tej samej chwili. Dlatego każda odległa galaktyka oddala się tym szybciej, im większy dzieli nas dystans. Na każdy milion lat świetlnych odległości prędkość ucieczki rośnie średnio o ponad 20 kilometrów na sekundę. W miarę jak przestrzeń się rozciąga, rozciągają się też fale światła, przesuwając barwę dalekich galaktyk ku czerwieni.',
  },
  {
    id: 'W20',
    kind: 'what-if',
    category: 'exploration',
    difficulty: 1,
    prompt: 'Astronauta podczas spaceru kosmicznego wylewa ciekłą wodę w otwartą próżnię kosmiczną. Co dzieje się z wodą?',
    explanation:
      'W próżni brak ciśnienia sprawia, że woda gwałtownie wrze i paruje nawet w niskiej temperaturze. Parowanie błyskawicznie odbiera jej ciepło, więc reszta niemal od razu zamarza w chmurę drobnych kryształków lodu.',
    source: 'https://www.nasa.gov/missions/station/iss-research/',
    scenario: 'particle-burst',
    params: { variant: 'water-vacuum' },
    options: [
      'Woda natychmiast wrze i jednocześnie zamarza w chmurę kryształków lodu',
      'Woda tworzy jedną wielką ciekłą kulę, która nigdy nie paruje ani nie zamarza',
      'Woda rozkłada się natychmiast na płonący wodór i tlen',
      'Woda spada prosto w stronę Słońca w postaci gęstej strugi deszczu',
    ],
    correctIndex: 0,
    theory:
      'Temperatura wrzenia wody zależy od ciśnienia powietrza: wysoko w górach woda wrze w niższej temperaturze, a w próżni wrze natychmiast. Gwałtowne parowanie zabiera kroplom ciepło tak szybko, że pozostała woda błyskawicznie ścina się w lód. W efekcie z jednej porcji wody powstaje mgiełka pary i lśniących kryształków, a po chwili sam lód powoli przechodzi w gaz pod wpływem światła Słońca. Przedmioty w cieniu na orbicie okołoziemskiej mogą wychłodzić się nawet poniżej minus 150 stopni Celsjusza, ale wodę zamraża przede wszystkim jej własne gwałtowne parowanie.',
  },
  {
    id: 'W21',
    kind: 'what-if',
    category: 'earth-moon',
    difficulty: 2,
    prompt: 'Potężny koronalny wyrzut masy ze Słońca dociera w stronę Ziemi. Jak reaguje nasza planeta?',
    explanation:
      'Pole magnetyczne Ziemi odchyla większość naładowanych cząstek, a część kieruje ku biegunom, gdzie w atmosferze zapalają się jasne zorze polarne. Silna burza geomagnetyczna może jednocześnie zakłócać satelity, nawigację i sieci energetyczne.',
    source: 'https://science.nasa.gov/sun/solar-storms-and-flares/',
    scenario: 'particle-burst',
    params: { variant: 'cme-aurora' },
    options: [
      'Chmura zdmuchuje całą ziemską atmosferę w ciągu kilku minut',
      'Magnetosfera odchyla większość cząstek, wywołując zorze i możliwe zakłócenia satelitów oraz sieci',
      'Ziemia zostaje wypchnięta ze swojej orbity daleko za Marsa',
      'Na całej planecie na tydzień gaśnie światło słoneczne',
    ],
    correctIndex: 1,
    theory:
      'Słońce co jakiś czas wyrzuca w kosmos miliardy ton naładowanej plazmy pędzącej z prędkością nawet 3000 kilometrów na sekundę. Gdy taka chmura dociera do Ziemi, napotyka niewidzialną tarczę naszego pola magnetycznego, czyli magnetosferę. Część cząstek spływa wzdłuż linii pola nad bieguny, pobudzając atomy tlenu i azotu do świecenia zielonymi, czerwonymi i fioletowymi zorzami. Zbyt silna burza potrafi jednak wzbudzić prądy w liniach wysokiego napięcia i na krótko zakłócić pracę satelitów.',
  },
  {
    id: 'W22',
    kind: 'what-if',
    category: 'black-holes',
    difficulty: 4,
    prompt: 'Z bezpiecznej, dalekiej odległości obserwujesz sondę spadającą prosto w czarną dziurę. Co widzisz, gdy zbliża się do horyzontu zdarzeń?',
    explanation:
      'Dla odległego obserwatora silna grawitacja spowalnia upływ czasu przy sondzie i rozciąga fale wysyłanego przez nią światła. Sonda wydaje się zwalniać, coraz mocniej czerwienieć, aż w końcu blaknie i zamiera tuż przy horyzoncie.',
    source: 'https://science.nasa.gov/universe/black-holes/',
    scenario: 'event-horizon',
    options: [
      'Sonda coraz bardziej przyspiesza, niebieszczeje i znika w jasnym błysku w chwili przekroczenia horyzontu',
      'Sonda wydaje się zwalniać, czerwienieć i zamierać tuż przy horyzoncie zdarzeń',
      'Sonda przekracza horyzont po krótkim czasie na naszym zegarze, a jej obraz urywa się nagle bez zmiany barwy',
      'Sonda zatrzymuje się na horyzoncie i świeci tam wiecznie coraz jaśniejszym, niebieskim światłem',
    ],
    correctIndex: 1,
    theory:
      'Grawitacja wpływa na tempo upływu czasu, a w pobliżu horyzontu zdarzeń efekt ten staje się skrajny. Z punktu widzenia samej sondy przekroczenie granicy trwa chwilę, lecz światłu wysyłanemu z powrotem coraz trudniej jest się wydostać. Dlatego daleki obserwator widzi, jak zegar na sondzie zwalnia, obraz czerwienieje i w ciągu ułamków sekundy blednie aż do zniknięcia. Przy czarnej dziurze o masie 10 Słońc obraz przygasa praktycznie do zera w mniej niż 1 milisekundę.',
  },
  {
    id: 'W23',
    kind: 'what-if',
    category: 'earth-moon',
    difficulty: 1,
    prompt: 'Astronauta stojący na Księżycu puszcza jednocześnie z tej samej wysokości ciężki młotek geologiczny i lekkie sokole piórko. Co spadnie pierwsze?',
    explanation:
      'Na Księżycu nie ma atmosfery, więc na żaden z przedmiotów nie działa opór powietrza. Grawitacja przyspiesza oba obiekty tak samo, dlatego młotek i piórko uderzają w grunt dokładnie w tym samym momencie.',
    source: 'https://science.nasa.gov/resource/the-apollo-15-hammer-feather-drop/',
    scenario: 'drop-test',
    options: [
      'Młotek spada znacznie szybciej, bo jest dużo cięższy od piórka',
      'Piórko unosi się w górę i odpływa w kosmos, a młotek spada',
      'Oba przedmioty spadają i uderzają w powierzchnię w tym samym momencie',
      'Żaden z przedmiotów nie spada, bo na Księżycu nie ma grawitacji',
    ],
    correctIndex: 2,
    theory:
      'Na Ziemi piórko opada wolniej niż młotek wyłącznie dlatego, że hamuje je powietrze. Gdy usuniemy atmosferę, grawitacja nadaje wszystkim ciałom dokładnie takie samo przyspieszenie, niezależnie od ich masy. W 1971 roku dowódca misji Apollo 15, David Scott, wykonał to słynne doświadczenie na żywo przed kamerami na Księżycu. Przy tamtejszej grawitacji, aż 6 razy słabszej niż ziemska, młotek i piórko opadały spokojnie ramię w ramię i dotknęły pyłu w jednej chwili.',
  },
  {
    id: 'W24',
    kind: 'what-if',
    category: 'earth-moon',
    difficulty: 2,
    prompt: 'Wyobraź sobie nierealny eksperyment: Ziemia nagle przestaje się obracać, ale powietrze i wszystko na powierzchni zachowuje dotychczasowy ruch. Co dzieje się w pierwszej sekundzie?',
    explanation:
      'Z powodu bezwładności atmosfera, oceany i wszystko, co nie jest na stałe przytwierdzone do gruntu, pędzi dalej na wschód. Na równiku oznacza to niszczycielski podmuch i ruch z prędkością około 1670 kilometrów na godzinę.',
    source: 'https://science.nasa.gov/earth/facts/',
    scenario: 'rotation-stop',
    options: [
      'Wszystko na powierzchni spokojnie stoi w miejscu, tylko dzień trwa cały rok',
      'Wszystko nieprzytwierdzone pędzi na wschód z prędkością do około 1670 kilometrów na godzinę',
      'Wszystkie przedmioty natychmiast odrywają się pionowo w kosmos',
      'Ziemia natychmiast zaczyna obracać się równie szybko w przeciwną stronę',
    ],
    correctIndex: 1,
    theory:
      'Ziemia obraca się bez przerwy, więc my, budynki, oceany i powietrze poruszamy się razem z nią na wschód. Na równiku ta prędkość wynosi około 1670 kilometrów na godzinę, czyli więcej niż prędkość dźwięku w powietrzu. Gdyby skorupa planety zahamowała w jednej chwili, bezwładność rzuciłaby oceany i atmosferę naprzód niczym pasażerów w gwałtownie hamującym autobusie. Nawet na szerokości geograficznej Polski ruch ten przekraczałby 1000 kilometrów na godzinę, wywołując naddźwiękowe wiatry i gigantyczne fale.',
  },
  {
    id: 'W25',
    kind: 'what-if',
    category: 'stars',
    difficulty: 3,
    prompt: 'Młoda gwiazda neutronowa ma potężne pole magnetyczne i wiruje niezwykle szybko wokół własnej osi. Jak widzimy ją z daleka?',
    explanation:
      'Nad biegunami magnetycznymi powstają dwie wąskie wiązki promieniowania, które obracają się razem z gwiazdą jak światło latarni morskiej. Jeśli wiązka co obrót omiata Ziemię, rejestrujemy regularne impulsy i nazywamy ten obiekt pulsarem.',
          source: 'https://science.nasa.gov/universe/stars/types/',
    scenario: 'particle-burst',
    params: { variant: 'pulsar' },
    options: [
      'Jako pulsar wysyłający wąskie wiązki promieniowania omiatające przestrzeń jak latarnia morska',
      'Jako zupełnie ciemną i nieruchomą planetę bez żadnego promieniowania',
      'Jako powoli gasnącą chmurę lodowych pierścieni',
      'Jako gwiazdę, która co sekundę kurczy się i powiększa dziesięciokrotnie',
    ],
    correctIndex: 0,
    theory:
      'Gdy masywna gwiazda zapada się w gwiazdę neutronową, zaczyna wirować znacznie szybciej, podobnie jak łyżwiarz przyciągający ręce do ciała. Jej oś magnetyczna bywa nachylona względem osi obrotu, więc silne wiązki fal radiowych i promieniowania kręcą się w kosmosie jak reflektor latarni. Gdy taka wiązka przelatuje przez Ziemię, radioteleskopy odbierają niezwykle punktualne błyski zwane pulsami. Najszybszy znany pulsar obraca się aż 716 razy na sekundę, szybciej niż ostrza kuchennego blendera.',
  },
];
