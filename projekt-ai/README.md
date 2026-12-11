Samochody

Prosta symulacja w JavaScript, w ktorej samochody same ucza sie jezdzic po torze. Kazde auto ma mala siec neuronowa, a po kazdej rundzie najlepsze auta sa kopiowane do nastepnego pokolenia z malymi zmianami (algorytm genetyczny).

Uruchomienie:

otworzyc index.html w przegladarce

Sterowanie:

F - pauza

T - turbo (10 razy szybciej)

N - nastepne pokolenie

R - nauka od nowa

Tor:

Tor trzymam w tablicy road, tak jak piasek w poprzednim projekcie. Jedna komorka to jeden piksel, 1 to droga, a 0 to trawa. Tor jest staly i tworze go na starcie.

Klasa Car:

Auto ma pozycje (x, y), kat w ktora strone jedzie, predkosc, swoj mozg (obiekt Brain) i liste kratek, przez ktore juz przejechalo.

W kazdym kroku auto robi to samo:

1. Czujniki. Auto ma 5 czujnikow pod katami -60, -30, 0, 30 i 60 stopni od kierunku jazdy. Kazdy czujnik idzie od auta do przodu co 2 piksele (punkt x + cos(kat) * d, y + sin(kat) * d) i sprawdza w tablicy road, czy tam jest jeszcze droga. Zatrzymuje sie na trawie albo po 120 pikselach. Wynik czujnika to ta odleglosc.

2. Wejscia do mozgu. Kazda odleglosc dziele przez 120, wiec wychodzi liczba od 0 (trawa tuz przed autem) do 1 (wolna droga). Do tego dochodzi predkosc podzielona przez 4 (maksymalna predkosc). Razem 6 liczb.

3. Ruch. Mozg zwraca 2 liczby od -1 do 1: skret i gaz. Kat zmienia sie o skret * 0.1, a predkosc o gaz * 0.2 (predkosc jest zawsze od 0 do 4, auto nie jezdzi do tylu). Potem x += cos(kat) * predkosc i y += sin(kat) * predkosc.

4. Wynik. Tor jest podzielony na kratki 20x20 pikseli. Po ruchu sprawdzam, w ktorej kratce jest auto. Jak to nowa kratka, dodaje ja do listy, a jak stara, zwiekszam licznik stania. Wynik auta to liczba roznych kratek.

5. Koniec. Auto odpada, jak wjedzie na trawe albo jak przez 120 krokow nie znajdzie nowej kratki (czyli stoi albo kreci sie w kolko).

Klasa Brain:

Mozg to siec neuronowa z 6 wejsciami, 6 neuronami w srodku i 2 wyjsciami. Kazdy neuron ma jedna wage dla kazdego wejscia i jeszcze jedna liczbe na koncu (bias). Na poczatku wszystkie wagi sa losowe od -1 do 1. Caly mozg to 56 liczb (6 * 7 + 2 * 7).

Liczenie wyglada tak. Kazdy neuron mnozy wejscia przez swoje wagi i dodaje bias:

suma = bias + w1 * x1 + w2 * x2 + ... + w6 * x6

a potem wynik to tanh(suma), czyli liczba od -1 do 1. Wyniki 6 neuronow w srodku sa wejsciami dla 2 ostatnich neuronow, a te 2 ostatnie to skret i gaz.

Mozg sie nie uczy w czasie jazdy. Zmienia sie tylko miedzy pokoleniami: kopia ma te same wagi, a przy mutacji kazda waga ma 15% szans, ze dostanie dodana losowa liczbe od -0.5 do 0.5.

Pokolenia:

W kazdym pokoleniu jest 100 aut. Jak wszystkie odpadna, sortuje je po wyniku i biore 10 najlepszych. Najlepsze auto przechodzi dalej bez zmian, a reszta to zmutowane kopie tych 10. Po kilku pokoleniach auta przejezdzaja caly tor.

Po prawej stronie widac mozg najlepszego auta. Zielone linie to dodatnie wagi, czerwone ujemne, a kolka sa jasniejsze, jak neuron ma wieksza wartosc.
