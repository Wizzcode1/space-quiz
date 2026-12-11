import type { Question } from '../../../questions/question.model';

export const BATCH_001_KADET_QUESTIONS: readonly Question[] = [
  {
    id: 'C41',
    kind: 'choice',
    category: 'solar-system',
    difficulty: 1,
    prompt: 'Skąd bierze się rdzawoczerwony kolor powierzchni Marsa?',
    options: [
      'Z gorącej lawy stale płynącej po równinach',
      'Z utlenionych minerałów żelaza, czyli rdzy w pyle i skałach',
      'Z czerwonych oceanów słonej wody',
      'Z gęstych chmur czerwonego dymu wulkanicznego',
    ],
    correctIndex: 1,
    explanation:
      'Pył i skały na Marsie zawierają dużo minerałów żelaza, które utleniły się podobnie jak rdzewiejący na Ziemi metal. Drobny rdzawy pył unosi się też w cienkiej atmosferze, nadając całej planecie czerwonawą barwę.',
    source: 'https://science.nasa.gov/mars/facts/',
    showcase: {
      id: 'mars-rust',
      name: 'Mars',
      kind: 'planet',
      radiusKm: 3_390,
      color: '#c45b3b',
    },
  },
  {
    id: 'C42',
    kind: 'choice',
    category: 'solar-system',
    difficulty: 1,
    prompt: 'Czym jest słynna Wielka Czerwona Plama widoczna na Jowiszu?',
    options: [
      'Potężną burzą większą od całej Ziemi',
      'Największym wygasłym wulkanem z czerwonej skały',
      'Rozległym morzem gorącej magmy na dnie krateru',
      'Cieniem rzucanym przez największy księżyc planety',
    ],
    correctIndex: 0,
    explanation:
      'Wielka Czerwona Plama to gigantyczny wir burzowy w chmurach Jowisza, szalejący nieprzerwanie od setek lat. Jest tak rozległy, że w jego wnętrzu zmieściłaby się cała nasza Ziemia.',
    source: 'https://science.nasa.gov/jupiter/jupiter-facts/',
    showcase: {
      id: 'jupiter-spot',
      name: 'Jowisz',
      kind: 'planet',
      radiusKm: 69_911,
      color: '#c98b63',
    },
  },
  {
    id: 'C43',
    kind: 'choice',
    category: 'solar-system',
    difficulty: 1,
    prompt: 'Która planeta jest średnio lżejsza od wody i unosiłaby się w gigantycznej wannie?',
    options: ['Merkury', 'Mars', 'Saturn', 'Ziemia'],
    correctIndex: 2,
    explanation:
      'Saturn składa się głównie z lekkich gazów, przede wszystkim wodoru i helu, dlatego jego średnia gęstość jest mniejsza niż gęstość wody. Jako jedyna planeta Układu Słonecznego nie zatonęłaby w odpowiednio wielkim basenie.',
    source: 'https://science.nasa.gov/saturn/facts/',
    showcase: {
      id: 'saturn-density',
      name: 'Saturn',
      kind: 'planet',
      radiusKm: 58_232,
      color: '#d8c18c',
    },
  },
  {
    id: 'C44',
    kind: 'choice',
    category: 'solar-system',
    difficulty: 1,
    prompt: 'Która planeta Układu Słonecznego krąży najdalej od Słońca?',
    options: ['Saturn', 'Uran', 'Jowisz', 'Neptun'],
    correctIndex: 3,
    explanation:
      'Neptun to ósma i najdalsza planeta naszego układu, oddalona od Słońca średnio trzydzieści razy bardziej niż Ziemia. Jedno pełne okrążenie Słońca zajmuje mu aż około 165 ziemskich lat.',
    source: 'https://science.nasa.gov/neptune/neptune-facts/',
    showcase: {
      id: 'neptune-far',
      name: 'Neptun',
      kind: 'planet',
      radiusKm: 24_622,
      color: '#3f6ad8',
    },
  },
  {
    id: 'C45',
    kind: 'choice',
    category: 'solar-system',
    difficulty: 1,
    prompt: 'Między orbitami których dwóch planet rozciąga się główny pas planetoid?',
    options: [
      'Wenus i Ziemi',
      'Marsa i Jowisza',
      'Ziemi i Marsa',
      'Jowisza i Saturna',
    ],
    correctIndex: 1,
    explanation:
      'Większość znanych planetoid krąży wokół Słońca w szerokim pasie pomiędzy orbitami Marsa i Jowisza. Choć astronomowie znają ich już ponad milion, łączna masa wszystkich tych skał jest mniejsza od masy naszego Księżyca.',
    source: 'https://science.nasa.gov/solar-system/asteroids/facts/',
  },
  {
    id: 'C46',
    kind: 'choice',
    category: 'earth-moon',
    difficulty: 1,
    prompt: 'Dlaczego odciski butów astronautów na Księżycu mogą przetrwać miliony lat?',
    options: [
      'Bo na Księżycu nie ma wiatru, deszczu ani płynącej wody',
      'Bo astronauci utrwalili je specjalnym twardym klejem',
      'Bo księżycowy pył każdej nocy zamarza w twardą skałę',
      'Bo grawitacja Księżyca jest dużo silniejsza od ziemskiej',
    ],
    correctIndex: 0,
    explanation:
      'Na Księżycu praktycznie nie ma atmosfery, więc nie wieje tam wiatr i nigdy nie pada deszcz mogący zatrzeć ślady. Odciski w księżycowym pyle zmieniają się jedynie bardzo powoli pod wpływem drobnych kosmicznych okruchów.',
    source: 'https://science.nasa.gov/moon/weather-on-the-moon/',
    showcase: {
      id: 'moon-footprints',
      name: 'Księżyc',
      kind: 'moon',
      radiusKm: 1_737,
      color: '#b8bec6',
    },
  },
  {
    id: 'C47',
    kind: 'choice',
    category: 'earth-moon',
    difficulty: 1,
    prompt: 'Co dzieje się w kosmosie podczas zaćmienia Słońca widzianego z Ziemi?',
    options: [
      'Ziemia wchodzi między Słońce a Księżyc',
      'Słońce na kilka minut przygasa i stygnie',
      'Księżyc przechodzi między Słońcem a Ziemią i rzuca na nią cień',
      'Gęsty obłok komet zasłania niebo nad całą planetą',
    ],
    correctIndex: 2,
    explanation:
      'Do zaćmienia Słońca dochodzi w fazie nowiu, gdy Księżyc ustawia się w jednej linii między Słońcem a Ziemią. W miejscach objętych pełnym cieniem Księżyca w środku dnia na chwilę robi się ciemno i widać zewnętrzną koronę Słońca.',
    source: 'https://science.nasa.gov/eclipses/',
    showcase: {
      id: 'moon-eclipse',
      name: 'Księżyc',
      kind: 'moon',
      radiusKm: 1_737,
      color: '#8d94a0',
    },
  },
  {
    id: 'C48',
    kind: 'choice',
    category: 'earth-moon',
    difficulty: 1,
    prompt: 'Czym naprawdę jest zjawisko nazywane potocznie „spadającą gwiazdą”?',
    options: [
      'Odległą gwiazdą spadającą z kosmosu w stronę Ziemi',
      'Błyskiem silników przelatującej wysoko rakiety',
      'Piorunem przeskakującym ponad chmurami burzowymi',
      'Drobnym okruchem kosmicznej skały lub pyłu spalającym się w atmosferze',
    ],
    correctIndex: 3,
    explanation:
      'Tak zwana spadająca gwiazda to meteor, czyli jasny ślad po małym ziarenku pyłu lub kamyku wpadającym z ogromną prędkością w ziemskie powietrze. Większość takich okruchów wyparowuje wysoko nad ziemią i nigdy nie dociera do gruntu.',
    source: 'https://science.nasa.gov/solar-system/meteors-meteorites/',
  },
  {
    id: 'C49',
    kind: 'choice',
    category: 'earth-moon',
    difficulty: 1,
    prompt: 'Około jakiej części powierzchni Ziemi pokrywają oceany i morza?',
    options: [
      'Około jednej czwartej (25%)',
      'Około siedmiu dziesiątych (71%)',
      'Równo połowy (50%)',
      'Niemal całej powierzchni (95%)',
    ],
    correctIndex: 1,
    explanation:
      'Światowy ocean zajmuje około 71% powierzchni naszej planety i gromadzi aż 97% całej ziemskiej wody. Właśnie dzięki tak ogromnym obszarom ciekłej wody Ziemia oglądana z kosmosu wygląda jak błękitna kula.',
    source: 'https://science.nasa.gov/earth/facts/',
    showcase: {
      id: 'earth-ocean',
      name: 'Ziemia',
      kind: 'planet',
      radiusKm: 6_371,
      color: '#2b7de9',
    },
  },
  {
    id: 'C50',
    kind: 'choice',
    category: 'exploration',
    difficulty: 1,
    prompt: 'Kto jako pierwszy człowiek w historii postawił stopę na Księżycu?',
    options: ['Neil Armstrong', 'Jurij Gagarin', 'John Glenn', 'Alan Shepard'],
    correctIndex: 0,
    explanation:
      'Amerykański astronauta Neil Armstrong zszedł po drabince lądownika Eagle na powierzchnię Księżyca w lipcu 1969 roku podczas misji Apollo 11. Chwilę później dołączył do niego drugi członek załogi, Buzz Aldrin.',
    source: 'https://www.nasa.gov/mission/apollo-11/',
  },
  {
    id: 'C51',
    kind: 'choice',
    category: 'exploration',
    difficulty: 1,
    prompt:
      'Dlaczego astronauci w otwartej przestrzeni kosmicznej rozmawiają przez radio, zamiast do siebie krzyczeć?',
    options: [
      'Bo silne światło Słońca zagłusza ludzki głos',
      'Bo w nieważkości struny głosowe przestają działać',
      'Bo w próżni kosmicznej nie ma powietrza przenoszącego dźwięk',
      'Bo grube szyby hełmów odbijają wszystkie fale radiowe',
    ],
    correctIndex: 2,
    explanation:
      'Dźwięk rozchodzi się jako drgania przekazywane między cząsteczkami powietrza, wody albo innego materiału. W pustej przestrzeni kosmicznej brakuje powietrza, więc bez łączności radiowej w hełmach panuje tam całkowita cisza.',
    source: 'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/speed-of-sound-interactive/',
  },
  {
    id: 'C52',
    kind: 'choice',
    category: 'exploration',
    difficulty: 1,
    prompt:
      'Po powierzchni której planety poza Ziemią jeździły zdalnie sterowane łaziki, takie jak Perseverance?',
    options: ['Wenus', 'Jowisza', 'Merkurego', 'Marsa'],
    correctIndex: 3,
    explanation:
      'Mars to jedyna planeta poza Ziemią, po której krajobrazie podróżowały wysłane przez ludzi kołowe roboty badawcze. Łazik Perseverance od 2021 roku bada tam dawne koryto rzeki i dno krateru Jezero, zbierając próbki skał.',
    source: 'https://science.nasa.gov/mission/mars-2020-perseverance/',
    showcase: {
      id: 'perseverance-rover',
      name: 'Perseverance',
      kind: 'probe',
      radiusKm: 0.0015,
      color: '#e2e8f0',
    },
  },
  {
    id: 'C53',
    kind: 'choice',
    category: 'stars',
    difficulty: 1,
    prompt:
      'Która gwiazda na północnym niebie prawie nie zmienia położenia i pomaga wyznaczać kierunek północny?',
    options: ['Betelgeza', 'Gwiazda Polarna', 'Syriusz', 'Proxima Centauri'],
    correctIndex: 1,
    explanation:
      'Gwiazda Polarna leży na niebie niemal dokładnie na przedłużeniu północnej osi obrotu Ziemi. Gdy nasza planeta obraca się nocą, pozostałe gwiazdy zataczają wokół niej kręgi, a ona sama wskazuje geograficzną północ.',
    source: 'https://science.nasa.gov/solar-system/skywatching/what-is-the-north-star-and-how-do-you-find-it/',
    showcase: {
      id: 'polaris',
      name: 'Gwiazda Polarna',
      kind: 'star',
      radiusKm: 32_000_000,
      color: '#fff3c4',
    },
  },
  {
    id: 'C54',
    kind: 'choice',
    category: 'stars',
    difficulty: 1,
    prompt:
      'Czym są ciemne plamy słoneczne widoczne czasami przez specjalne filtry na tarczy Słońca?',
    options: [
      'Obszarami nieco chłodniejszymi od otoczenia, gdzie działa silne pole magnetyczne',
      'Dziurami prowadzącymi do pustego i zimnego wnętrza Słońca',
      'Chmurami czarnego dymu po spalaniu kosmicznego węgla',
      'Cieniami dużych planet przelatujących tuż nad powierzchnią Słońca',
    ],
    correctIndex: 0,
    explanation:
      'Plamy słoneczne powstają tam, gdzie silne pole magnetyczne utrudnia gorącemu gazowi unoszenie ciepła z głębi gwiazdy. Choć nadal mają kilka tysięcy stopni Celsjusza, są chłodniejsze od sąsiednich miejsc i dlatego na ich tle wyglądają na ciemne.',
    source: 'https://spaceplace.nasa.gov/solar-activity/en/',
    showcase: {
      id: 'sunspots-star',
      name: 'Słońce',
      kind: 'star',
      radiusKm: 696_340,
      color: '#ffe8a3',
    },
  },
  {
    id: 'C55',
    kind: 'choice',
    category: 'galaxies-cosmology',
    difficulty: 1,
    prompt: 'Jak nazywa się galaktyka, w której znajduje się Słońce wraz z Ziemią?',
    options: [
      'Galaktyka Andromedy',
      'Wielki Obłok Magellana',
      'Droga Mleczna',
      'Mgławica Oriona',
    ],
    correctIndex: 2,
    explanation:
      'Nasz Układ Słoneczny leży w jednym z ramion wielkiej galaktyki nazywanej Drogą Mleczną. Pod ciemnym nocnym niebem jej dysk pełen odległych gwiazd widać z Ziemi jako jasną, mleczną wstęgę.',
    source: 'https://science.nasa.gov/universe/galaxies/',
    showcase: {
      id: 'milky-way-home',
      name: 'Droga Mleczna',
      kind: 'galaxy',
      radiusKm: 5e17,
      color: '#a8c0f0',
    },
  },
  {
    id: 'C56',
    kind: 'choice',
    category: 'galaxies-cosmology',
    difficulty: 1,
    prompt: 'Czym w kosmosie jest galaktyka?',
    options: [
      'Pojedynczą wielką gwiazdą otoczoną kilkoma planetami',
      'Wąskim pasem komet krążących tuż za orbitą Neptuna',
      'Świecącą warstwą powietrza nad biegunami Ziemi',
      'Ogromnym skupiskiem gwiazd, planet, gazu i pyłu związanych grawitacją',
    ],
    correctIndex: 3,
    explanation:
      'Galaktyka to olbrzymia kosmiczna wyspa złożona z gwiazd, ich planet oraz obłoków gazu i pyłu utrzymywanych razem przez wspólne przyciąganie. Najmniejsze galaktyki liczą tysiące gwiazd, a największe mieszczą ich nawet biliony.',
    source: 'https://science.nasa.gov/universe/galaxies/',
    showcase: {
      id: 'spiral-galaxy-kadet',
      name: 'Galaktyka',
      kind: 'galaxy',
      radiusKm: 4e17,
      color: '#cbb8ff',
    },
  },
  {
    id: 'C57',
    kind: 'choice',
    category: 'black-holes',
    difficulty: 1,
    prompt: 'Dlaczego sama czarna dziura jest całkowicie ciemna i nie świeci jak gwiazda?',
    options: [
      'Składa się z zimnego popiołu i czarnych skał',
      'Jej przyciąganie jest tak silne, że nie potrafi z niej uciec nawet światło',
      'Zawsze zasłaniają ją gęste chmury deszczowe',
      'Świeci wyłącznie w dzień, gdy nie widać nocnego nieba',
    ],
    correctIndex: 1,
    explanation:
      'W czarnej dziurze ogromna ilość materii jest ściśnięta na bardzo małej przestrzeni, przez co grawitacja staje się tam niewyobrażalnie silna. Za jej granicą przyciąganie zatrzymuje nawet promienie światła, dlatego sam obiekt pozostaje zupełnie czarny.',
    source: 'https://spaceplace.nasa.gov/black-holes/en/',
    showcase: {
      id: 'black-hole-dark',
      name: 'Czarna dziura',
      kind: 'black-hole',
      radiusKm: 30,
      color: '#e9863a',
    },
  },
  {
    id: 'C58',
    kind: 'choice',
    category: 'black-holes',
    difficulty: 1,
    prompt:
      'Co stałoby się z orbitą Ziemi, gdyby Słońce zamieniło się w czarną dziurę o dokładnie takiej samej masie?',
    options: [
      'Czarna dziura natychmiast wciągnęłaby wszystkie planety jak odkurzacz',
      'Ziemia od razu wystrzeliłaby w stronę sąsiednich gwiazd',
      'Ziemia krążyłaby dalej po tej samej orbicie, choć zapadłby mróz i ciemność',
      'Księżyc zamieniłby się miejscami ze Słońcem w środku układu',
    ],
    correctIndex: 2,
    explanation:
      'Czarne dziury nie działają jak kosmiczne odkurzacze i z daleka przyciągają dokładnie tak samo jak każdy inny obiekt o tej samej masie. Bez światła i ciepła Słońca na Ziemi zrobiłoby się lodowato i ciemno, ale nasza planeta nie spadłaby do środka.',
    source: 'https://science.nasa.gov/universe/black-holes/',
    showcase: {
      id: 'solar-mass-bh',
      name: 'Czarna dziura',
      kind: 'black-hole',
      radiusKm: 3,
      color: '#f09848',
    },
  },
  {
    id: 'W26',
    kind: 'what-if',
    category: 'stars',
    difficulty: 1,
    prompt:
      'Ogromny, mroźny obłok kosmicznego gazu i pyłu zaczyna zapadać się pod własnym przyciąganiem, a jego środek ściska się coraz mocniej. Co w końcu wydarzy się w centrum obłoku?',
    explanation:
      'Ściskany grawitacją gaz w samym środku obłoku rozgrzewa się aż do milionów stopni Celsjusza. W tak gorącym i gęstym wnętrzu wodór zaczyna łączyć się w hel i zapala się nowa, świecąca gwiazda.',
    source: 'https://science.nasa.gov/universe/stars/',
    scenario: 'stellar-collapse',
    params: { variant: 'ignition' },
    options: [
      'Środek rozgrzeje się do milionów stopni i zapali się w nim nowa gwiazda',
      'Cały obłok zamarznie w jedną gigantyczną kostkę lodu',
      'Gaz zamieni się bez śladu w pustą próżnię bez żadnych gwiazd',
      'Obłok odbije się jak gumowa piłka i ułoży w idealny kwadrat',
    ],
    correctIndex: 0,
    theory:
      'Nowe gwiazdy rodzą się w rozległych, bardzo zimnych obłokach gazu i pyłu, które astronomowie nazywają gwiezdnymi żłobkami. Gdy gęstszy fragment takiego obłoku zaczyna przyciągać coraz więcej materii, kurczy się i mocno nagrzewa od środka, zupełnie jak powietrze ściskane w pompce rowerowej. Po milionach lat temperatura w centrum sięga kilkunastu milionów stopni Celsjusza i młoda gwiazda zaczyna samodzielnie świecić. Jeden taki kosmiczny obłok potrafi mieć masę tysięcy Słońc i dać początek całej gromadzie gwiazd.',
  },
  {
    id: 'W27',
    kind: 'what-if',
    category: 'earth-moon',
    difficulty: 1,
    prompt:
      'Skalny okruch z kosmosu wielkości piłki plażowej leci z ogromną prędkością prosto na Księżyc, wokół którego nie ma powietrza. Co stanie się podczas dolotu do powierzchni?',
    explanation:
      'Ponieważ Księżyc nie ma gęstej atmosfery, nic nie wyhamuje ani nie spali nadlatującego kamienia po drodze. Okruch uderzy z pełną prędkością prosto w grunt, wybijając nowy krater i wyrzucając na boki fontannę pyłu.',
    source: 'https://science.nasa.gov/moon/lunar-craters/',
    scenario: 'impact',
    params: { target: 'moon' },
    options: [
      'Spali się wysoko nad Księżycem i w ogóle nie dotknie gruntu',
      'Nie spali się po drodze i uderzy z pełną prędkością w grunt, wybijając krater',
      'Miękko wyhamuje tuż nad powierzchnią i opadnie jak płatek śniegu',
      'Odbije się od niewidzialnej warstwy chmur i wróci w stronę Ziemi',
    ],
    correctIndex: 1,
    theory:
      'Ziemię otacza gruby płaszcz powietrza, w którym większość małych kamieni z kosmosu spala się wysoko na niebie jako jasne meteory. Na Księżycu takiej powietrznej tarczy nie ma, więc nawet drobny okruch pędzi bez przeszkód aż do samego zderzenia z gruntem. Uderza szybciej niż pocisk i w ułamku sekundy żłobi miseczkowate zagłębienie otoczone wyrzuconym pyłem. Właśnie dlatego tarcza Księżyca oglądana przez lornetkę jest gęsto usiana tysiącami kraterów.',
  },
  {
    id: 'W28',
    kind: 'what-if',
    category: 'earth-moon',
    difficulty: 1,
    prompt:
      'Księżyc krąży wokół Ziemi i przyciąga wody oceanów, podczas gdy nasza planeta obraca się wokół własnej osi. Jak układają się wtedy wybrzuszenia morskiej wody?',
    explanation:
      'Grawitacja Księżyca działa najsilniej na bliższą stronę Ziemi, a najsłabiej na najdalszą, przez co woda wybrzusza się po obu stronach planety jednocześnie. Obracająca się Ziemia przechodzi pod tymi dwoma wybrzuszeniami, więc większość wybrzeży ma dwa przypływy w ciągu doby.',
    source: 'https://science.nasa.gov/moon/tides/',
    scenario: 'orbit-change',
    params: { variant: 'tidal-shift' },
    options: [
      'Cała woda zbiera się wyłącznie na biegunie północnym i południowym',
      'Woda tworzy jedną wysoką górę tylko po stronie zwróconej do Księżyca',
      'Woda wybrzusza się po obu stronach Ziemi naraz, dając zwykle dwa przypływy na dobę',
      'Oceany zamarzają zawsze wtedy, gdy Księżyc wschodzi nad horyzont',
    ],
    correctIndex: 2,
    theory:
      'Przyciąganie Księżyca nie podnosi wody pionowo w kosmos, lecz delikatnie przesuwa ją wokół ziemskiego globu. Ponieważ bliższa strona Ziemi jest przyciągana mocniej niż środek planety, a dalsza strona słabiej, oceany układają się w kształt lekko rozciągniętej piłki do rugby. Jedno wybrzuszenie wody powstaje od strony Księżyca, a drugie dokładnie po przeciwnej stronie Ziemi. Gdy lądy obracają się przez te dwa wodne wzgórza, na plażach co nieco ponad dwanaście godzin pojawia się kolejny przypływ.',
  },
  {
    id: 'W29',
    kind: 'what-if',
    category: 'solar-system',
    difficulty: 1,
    prompt:
      'Fobos, większy z dwóch księżyców Marsa, krąży niezwykle nisko nad planetą i w każdym stuleciu zbliża się do niej o prawie dwa metry. Jaki finał czeka go za około 50 milionów lat?',
    explanation:
      'Fobos powoli zacieśnia swoją orbitę po spirali i nie zdoła utrzymać się na niej w nieskończoność. Za około 50 milionów lat uderzy w Marsa albo rozpadnie się pod wpływem jego przyciągania, tworząc wokół planety pyłowy pierścień.',
    source: 'https://science.nasa.gov/mars/moons/phobos/',
    scenario: 'orbit-change',
    params: { variant: 'spiral-infall', system: 'mars-phobos' },
    options: [
      'Oddali się od Marsa i zamieszka w pasie komet za Neptunem',
      'Zapali się od środka i stanie się małym drugim Słońcem',
      'Zatrzyma się w miejscu i zawiśnie nieruchomo nad biegunem Marsa',
      'Zbliży się tak bardzo, że uderzy w Marsa albo rozpadnie się w pierścień wokół planety',
    ],
    correctIndex: 3,
    theory:
      'Nasz ziemski Księżyc powoli oddala się od Ziemi o kilka centymetrów rocznie, natomiast marsjański Fobos zachowuje się odwrotnie. Krąży tak blisko Czerwonej Planety, że okrąża ją aż trzy razy w ciągu jednej doby. Zbliżając się o niespełna dwa metry na każde sto lat, ten przypominający ziemniaka księżyc o szerokości około 27 kilometrów zmierza ku zagładzie. Jeśli przyciąganie Marsa rozerwie go jeszcze przed upadkiem, Czerwona Planeta zyska własny pierścień z kamieni i pyłu.',
  },
  {
    id: 'W30',
    kind: 'what-if',
    category: 'galaxies-cosmology',
    difficulty: 1,
    prompt:
      'Patrząc przez teleskopy z Ziemi, widzimy, że dalekie galaktyki uciekają od nas we wszystkich kierunkach. Co zobaczylibyśmy, gdybyśmy przenieśli się do zupełnie innej, odległej galaktyki?',
    explanation:
      'Wszechświat nie rozszerza się wokół jednego wybranego środka, lecz rozciąga się sama przestrzeń pomiędzy gromadami galaktyk. Dlatego obserwator w dowolnej innej galaktyce również zobaczyłby dalekie galaktyki uciekające od niego we wszystkie strony.',
    source: 'https://science.nasa.gov/universe/overview/',
    scenario: 'expansion',
    options: [
      'Wszystkie galaktyki pędziłyby tylko w stronę Ziemi stojącej w środku kosmosu',
      'Tam również zobaczylibyśmy dalekie galaktyki oddalające się we wszystkie strony',
      'Z innej galaktyki nie byłoby widać ani jednej sąsiedniej galaktyki',
      'Wszystkie galaktyki stałyby nieruchomo ułożone w jedną prostą linię',
    ],
    correctIndex: 1,
    theory:
      'To, że dalekie galaktyki od nas uciekają, wcale nie oznacza, że Ziemia leży w wyjątkowym centrum Wszechświata. Wyobraź sobie rosnące w piekarniku ciasto drożdżowe z rodzynkami, w którym samo ciasto powiększa swoją objętość. Niezależnie od tego, na której rodzynce usiądziesz, wszystkie pozostałe rodzynki będą się od ciebie oddalać. Dokładnie tak zachowuje się rozszerzająca się przestrzeń pomiędzy odległymi galaktykami w całym kosmosie.',
  },
  {
    id: 'W31',
    kind: 'what-if',
    category: 'exploration',
    difficulty: 1,
    prompt:
      'Sonda kosmiczna pędzi z ogromną prędkością ku dalekiemu Neptunowi, nie mając na pokładzie wielkich zbiorników paliwa do wyhamowania. Jak przebiegnie jej spotkanie z planetą?',
    explanation:
      'Bez potężnego hamowania sonda nie może wylądować ani zatrzymać się na stałej orbicie wokół planety. Przelatuje więc blisko Neptuna, w ciągu niewielu godzin wykonuje cenne zdjęcia oraz pomiary i mknie dalej w głąb kosmosu.',
    source: 'https://science.nasa.gov/mission/voyager/voyager-2/',
    scenario: 'flyby',
    params: { variant: 'gravity-assist', primary: 'neptune' },
    options: [
      'Mija planetę w szybkim przelocie, robi z bliska zdjęcia i leci dalej w kosmos',
      'Samoczynnie zatrzymuje się nad chmurami i zawisa nieruchomo na lata',
      'Miękko ląduje na stałym lodowym lądzie na równiku Neptuna',
      'Zawraca dokładnie po własnym śladzie prosto na Ziemię',
    ],
    correctIndex: 0,
    theory:
      'Aby dolecieć na krańce Układu Słonecznego w kilkanaście lat zamiast w całe stulecia, sondy muszą podróżować z prędkością kilkudziesięciu tysięcy kilometrów na godzinę. Zabrać ze sobą tyle paliwa, by na końcu nagle wyhamować, jest przy tak dalekich misjach niezwykle trudno. Dlatego sonda Voyager 2 w 1989 roku przemknęła obok błękitnego Neptuna w szybkim przelocie, fotografując z bliska jego chmury i księżyce. Po tym spotkaniu poleciała dalej i dziś przemierza już przestrzeń między gwiazdami.',
  },
  {
    id: 'W32',
    kind: 'what-if',
    category: 'exploration',
    difficulty: 1,
    prompt:
      'Aby przećwiczyć obronę Ziemi, inżynierowie celowo kierują niewielką sondę kosmiczną prosto w małą planetoidę. Co zmienia takie uderzenie?',
    explanation:
      'Zderzenie wybija w przestrzeń potężną chmurę kamieni i pyłu, a odrzut lekko popycha całą planetoidę. Sonda nie rozrywa góry skalnej na drobny pył, lecz delikatnie zmienia jej tor ruchu, co udowodniła misja DART.',
    source:
      'https://www.nasa.gov/news-release/nasa-confirms-dart-mission-impact-changed-asteroids-motion-in-space/',
    scenario: 'impact',
    params: { target: 'asteroid', projectile: 'probe' },
    options: [
      'Planetoida wyparowuje bez śladu w jedną sekundę jak kropla wody',
      'Sonda przykleja się do skały bez żadnego pyłu i bez zmiany jej ruchu',
      'Wybita chmura odłamków i siła uderzenia lekko zmieniają orbitę planetoidy',
      'Planetoida zamienia się w świecącą gwiazdę krążącą wokół Ziemi',
    ],
    correctIndex: 2,
    theory:
      'W filmach kosmiczne skały wysadza się na kawałki, ale w rzeczywistości wystarczy lekko popchnąć groźną planetoidę odpowiednio wcześnie, na lata przed możliwym spotkaniem z Ziemią. We wrześniu 2022 roku sonda DART wielkości automatu z napojami uderzyła w planetoidę Dimorphos z prędkością około 22 500 kilometrów na godzinę. Wyrzucony pióropusz głazów zadziałał jak dodatkowy odrzut i skrócił czas jej obiegu wokół sąsiedniej planetoidy aż o około 32 minuty. Był to pierwszy w historii udany test celowej zmiany ruchu ciała niebieskiego przez człowieka.',
  },
];
