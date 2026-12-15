% PRIMER 2: Osetljivost detektora ivica na sum (sinteticka slika)
clear; close all;
[f, maska, G] = sinteticka_slika();
sigme = [0.01 0.05 0.1 0.15 0.2];      % standardne devijacije Gausovog suma
metode = {'sobel', 'prewitt', 'roberts', 'log', 'canny'};
pragovi = logspace(-3, -0.05, 30);     % pragovi za Sobel, Prewitt, Roberts, Canny
pragovi_log = logspace(-5, -1, 30);    % LoG koristi mnogo manje pragove
Fnaj = zeros(numel(metode), numel(sigme));
Tnaj = zeros(numel(metode), numel(sigme));
for j = 1:numel(sigme)
    rng(0);
    fs = min(max(f + sigme(j) * randn(size(f)), 0), 1);   % odsecanje na [0,1]
    for i = 1:numel(metode)
        if strcmp(metode{i}, 'log'), niz = pragovi_log; else, niz = pragovi; end
        for T = niz
            if strcmp(metode{i}, 'canny')
                E = edge(fs, 'canny', [0.4 * T, T]);   % T1 = 0.4 T2
            else
                E = edge(fs, metode{i}, T);
            end
            F = ocena_ivica(E, G, 2);
            if F > Fnaj(i, j)
                Fnaj(i, j) = F;  Tnaj(i, j) = T;
            end
        end
    end
    fprintf('sigma = %.2f: F = ', sigme(j));
    fprintf('%.3f ', Fnaj(:, j));
    fprintf('\n');
end
upisi_tabelu('p2_f_mera.txt', [sigme; Fnaj]);
upisi_tabelu('p2_pragovi.txt', Tnaj);
% slike za sigma = 0.1 sa najboljim pragom svake metode
rng(0);
fs = min(max(f + 0.1 * randn(size(f)), 0), 1);
sacuvaj_sliku(fs, 'p2_sum_01.png');
for i = 1:numel(metode)
    T = Tnaj(i, 3);
    if strcmp(metode{i}, 'canny')
        E = edge(fs, 'canny', [0.4 * T, T]);
    else
        E = edge(fs, metode{i}, T);
    end
    sacuvaj_sliku(E, ['p2_' metode{i} '_01.png']);
end
sacuvaj_sliku(f, 'p2_original.png');
figure; plot(sigme, Fnaj', '-o', 'LineWidth', 1.5); grid on;
legend(metode); xlabel('sigma suma'); ylabel('F-mera');
