function [fr, psnr_k] = lucy_richardson(g, PSF, broj_iter, ref)
% LUCY_RICHARDSON Iterativna nelinearna restauracija (Richardson 1972, Lucy 1974):
%   f_{k+1} = f_k .* ( h' * ( g ./ (h * f_k) ) )
% Ako je zadata originalna slika ref, vraca i PSNR posle svake iteracije.
H = psf2otf(PSF, size(g));
g = max(g, 0);                         % algoritam pretpostavlja nenegativne podatke
fr = g;                                % pocetna procena
psnr_k = zeros(broj_iter, 1);
for k = 1:broj_iter
    procena = real(ifft2(H .* fft2(fr)));
    odnos = g ./ max(procena, 1e-6);
    fr = fr .* real(ifft2(conj(H) .* fft2(odnos)));
    if nargin > 3
        psnr_k(k) = psnr_db(fr, ref);
    end
end
end
