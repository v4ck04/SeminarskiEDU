% PRIMER 1: Detekcija ivica gradijentnim operatorima, LoG i Kenijevim detektorom
clear; close all;
f = im2double(imread('kamera.png'));
% (a) sopstveni Sobelov gradijent
[M, alfa] = sobel_gradijent(f);
fprintf('Intenzitet gradijenta: min %.3f, max %.3f, srednja %.3f\n', ...
        min(M(:)), max(M(:)), mean(M(:)));
E_sop = M > 0.25 * max(M(:));          % jednostavan prag: 25 % maksimuma
% (b) funkcija edge sa automatski izabranim pragom
metode = {'sobel', 'prewitt', 'roberts', 'log', 'canny'};
rez = zeros(numel(metode), 2);
E = cell(1, numel(metode));
for i = 1:numel(metode)
    if strcmp(metode{i}, 'canny')
        [E{i}, t] = edge(f, 'canny', [0.05 0.15]);   % zadati pragovi T1 i T2
    else
        [E{i}, t] = edge(f, metode{i});              % automatski izabran prag
    end
    rez(i, :) = [t(end), nnz(E{i})];
    fprintf('%-8s prag = %.4f, broj piksela ivica = %6d\n', ...
            metode{i}, t(end), nnz(E{i}));
end
fprintf('Sopstveni Sobel (prag 25 %% maks.): %d piksela ivica\n', nnz(E_sop));
upisi_tabelu('p1_ivice.txt', rez);
figure;
subplot(2,3,1), imshow(M, []), title('Sobel: |grad f|');
for i = 1:numel(metode)
    subplot(2,3,i+1), imshow(E{i}), title(metode{i});
end
sacuvaj_sliku(M / max(M(:)), 'p1_gradijent.png');
sacuvaj_sliku(E_sop, 'p1_sobel_sopstveni.png');
for i = 1:numel(metode)
    sacuvaj_sliku(E{i}, ['p1_' metode{i} '.png']);
end
