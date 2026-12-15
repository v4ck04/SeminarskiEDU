% PRIMER 8: Restauracija stvarne slike zamucene pomeranjem kamere
clear; close all;
g = im2double(imread('sat_pokret.png'));
duzine = [10 15 20 25 30];
figure;
for i = 1:numel(duzine)
    PSF = fspecial('motion', duzine(i), 0);      % horizontalno pomeranje
    gp = padarray(g, [32 32], 'symmetric');
    fr = vajner_filtar(gp, PSF, 0.01);
    fr = fr(33:end-32, 33:end-32);
    subplot(2, 3, i+1), imshow(fr), title(sprintf('duzina %d', duzine(i)));
    sacuvaj_sliku(fr, sprintf('p8_sat_%02d.png', duzine(i)));
end
subplot(2, 3, 1), imshow(g), title('Snimljena slika');
sacuvaj_sliku(g, 'p8_sat_original.png');
