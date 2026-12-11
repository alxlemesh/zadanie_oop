Samochody

Prosta symulacja w JavaScript, w ktorej samochody same ucza sie jezdzic po torze. Kazde auto ma mala siec neuronowa, a po kazdej rundzie najlepsze auta sa kopiowane do nastepnego pokolenia z malymi zmianami (algorytm genetyczny).

Uruchomienie:

otworzyc index.html w przegladarce

Sterowanie:

F - pauza

T - turbo (10 razy szybciej)

N - nastepne pokolenie

R - nauka od nowa

Rysowanie toru:

Tor trzymam w tablicy road, tak jak piasek w poprzednim projekcie. Jedna komorka to jeden piksel, 1 to droga, a 0 to trawa. Tor tworze raz na starcie.

Ksztalt toru to krzywa we wspolrzednych biegunowych, czyli elipsa, ktora "faluje" przez sin i cos:

$$r(t) = 1 + 0.22 \sin(3t) + 0.1 \cos(7t), \quad t \in [0, 2\pi)$$

$$x(t) = 450 + 320 \cdot r(t) \cos t, \qquad y(t) = 300 + 180 \cdot r(t) \sin t$$

Biore $t$ co $0.01$ (okolo 630 punktow) i w kazdym punkcie $(x_c, y_c)$ wstawiam kolko drogi o promieniu $R = 20$. Piksel $(x, y)$ jest droga, jesli:

$$(x - x_c)^2 + (y - y_c)^2 \le R^2$$

Wiec droga ma szerokosc $2R = 40$ pikseli. Start jest w punkcie $t = 0$, a kierunek startu to kierunek krzywej w tym miejscu:

$$\theta_0 = \text{atan2}\big(y(0.01) - y(0),\; x(0.01) - x(0)\big)$$

Klasa Car:

Auto ma pozycje $(x, y)$, kat $\theta$, predkosc $v$, swoj mozg (obiekt Brain) i zbior kratek $V$, przez ktore juz przejechalo. W kazdym kroku auto robi to samo:

1. Czujniki. Auto ma 5 czujnikow pod katami $\alpha_i \in \{-60^\circ, -30^\circ, 0^\circ, 30^\circ, 60^\circ\}$ od kierunku jazdy. Czujnik idzie do przodu co 2 piksele, az trafi na trawe albo dojdzie do 120:

$$p_i(d) = \big(x + d\cos(\theta + \alpha_i),\; y + d\sin(\theta + \alpha_i)\big), \quad d = 0, 2, 4, \ldots$$

$$d_i = \min\big(120,\ \text{pierwsze } d \text{, dla ktorego } p_i(d) \text{ to trawa}\big)$$

2. Wejscia do mozgu. Odleglosci i predkosc dziele, zeby byly od 0 do 1:

$$x_i = \frac{d_i}{120} \quad (i = 1, \ldots, 5), \qquad x_6 = \frac{v}{4}$$

3. Ruch. Mozg zwraca skret $o_1$ i gaz $o_2$, oba od -1 do 1. Potem:

$$\theta_{t+1} = \theta_t + 0.1 \cdot o_1$$

$$v_{t+1} = \min\big(4,\ \max(0,\ v_t + 0.2 \cdot o_2)\big)$$

$$x_{t+1} = x_t + v_{t+1} \cos\theta_{t+1}, \qquad y_{t+1} = y_t + v_{t+1} \sin\theta_{t+1}$$

(os $y$ na canvasie idzie w dol, dlatego $\sin$ dodatni to jazda w dol).

4. Fizyka. W symulacji nie ma masy ani tarcia, auto to tylko punkt z predkoscia i katem, a jeden krok to $\Delta t = 1$. Z tych wzorow wychodzi:

- przyspieszenie: $a = \frac{\Delta v}{\Delta t} = 0.2 \cdot o_2$, czyli maksymalnie $0.2 \ \text{px/krok}^2$
- maksymalna predkosc: $v_{max} = 4$ px/krok, przy 60 klatkach na sekunde to $4 \cdot 60 = 240$ px/s
- czas rozpedzania od 0 do $v_{max}$: $t = \frac{v_{max}}{a} = \frac{4}{0.2} = 20$ krokow
- predkosc katowa: $\omega = 0.1 \cdot o_1$ rad/krok, czyli maksymalnie okolo $5.7^\circ$ na krok
- promien skretu: $R_{skretu} = \frac{v}{\omega}$, najmniejszy przy pelnej predkosci to $\frac{4}{0.1} = 40$ px, tyle co szerokosc drogi

5. Wynik. Tor jest podzielony na kratki 20x20. Po ruchu sprawdzam kratke auta:

$$c_t = \left( \left\lfloor \frac{x_t}{20} \right\rfloor, \left\lfloor \frac{y_t}{20} \right\rfloor \right)$$

Jak kratki $c_t$ nie ma jeszcze w $V$, to dodaje ja do $V$ i zeruje licznik stania, a jak juz byla, to licznik rosnie o 1. Wynik auta to liczba roznych kratek:

$$F = |V|$$

6. Koniec. Auto odpada, jak $(x, y)$ jest na trawie albo jak licznik stania przekroczy 120 krokow (auto stoi albo kreci sie w kolko).

Klasa Brain:

Mozg to siec neuronowa 6 -> 6 -> 2. Kazdy neuron ma wage dla kazdego wejscia i bias. Neurony w srodku licza:

$$h_j = \tanh\left(b_j + \sum_{i=1}^{6} w_{ji} \, x_i\right), \quad j = 1, \ldots, 6$$

a 2 ostatnie neurony dostaja wyniki $h_j$ jako wejscia:

$$o_k = \tanh\left(c_k + \sum_{j=1}^{6} u_{kj} \, h_j\right), \quad k = 1, 2$$

gdzie $o_1$ to skret, a $o_2$ to gaz. Funkcja tanh sprawia, ze wynik jest zawsze od -1 do 1:

$$\tanh(z) = \frac{e^z - e^{-z}}{e^z + e^{-z}}$$

Liczba wszystkich parametrow mozgu (wagi + biasy):

$$6 \cdot (6 + 1) + 2 \cdot (6 + 1) = 42 + 14 = 56$$

Na poczatku kazda waga jest losowa: $w \sim U(-1, 1)$.

Uczenie (pokolenia):

Mozg nie uczy sie w czasie jazdy, nie ma tu gradientow ani backpropagation. Zmienia sie tylko miedzy pokoleniami:

1. W pokoleniu jest 100 aut. Jak wszystkie odpadna, sortuje je po wyniku: $F_1 \ge F_2 \ge \ldots \ge F_{100}$.

2. 10 najlepszych zostaje rodzicami.

3. Najlepsze auto przechodzi do nowego pokolenia bez zmian, wiec rekord nigdy nie spada.

4. Pozostale 99 aut to kopie losowych rodzicow z mutacja. Kazda z 56 wag zmienia sie tak:

$$w' = \begin{cases} w + 0.5 \cdot u, & \text{z prawdopodobienstwem } 0.15 \\ w, & \text{w przeciwnym razie} \end{cases} \qquad u \sim U(-1, 1)$$

Srednio w jednym dziecku zmienia sie $56 \cdot 0.15 = 8.4$ wag. Lepsze mozgi maja wieksze $F$, wiec czesciej zostaja rodzicami i po kilku pokoleniach auta przejezdzaja caly tor.

Rysowanie mozgu:

Po prawej stronie widac mozg najlepszego auta. Linia ma kolor zielony dla $w > 0$ i czerwony dla $w < 0$, a jej grubosc to $\min(3,\ 2|w|)$. Jasnosc kolka neuronu z wartoscia $a$ to:

$$L = 50\% + 50\% \cdot a$$

Zrodla:

Algorytm genetyczny (Wikipedia): https://pl.wikipedia.org/wiki/Algorytm_genetyczny

Siec neuronowa (Wikipedia): https://pl.wikipedia.org/wiki/Sie%C4%87_neuronowa

Neuroewolucja, czyli uczenie sieci neuronowej algorytmem genetycznym (Wikipedia, po angielsku): https://en.wikipedia.org/wiki/Neuroevolution

Podobny projekt w innym jezyku, C# i Unity (Samuel Arzt, "Deep Learning Cars"). Tam tez auta maja 5 czujnikow, siec neuronowa i algorytm genetyczny. Roznice: jego siec ma 2 warstwy w srodku (4 i 3 neurony), a nowe auta powstaja z dwoch rodzicow (krzyzowanie), a u mnie jest 1 warstwa i tylko mutacja.

- opis projektu: https://arztsamuel.github.io/en/projects/unity/deepCars/deepCars.html
- kod: https://github.com/ArztSamuel/Applying_EANNs
