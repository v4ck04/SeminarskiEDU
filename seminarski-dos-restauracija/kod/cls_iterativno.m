function [fr, gama] = cls_iterativno(g, PSF, snaga_suma)
% CLS_ITERATIVNO Bira gama tako da kvadrat norme reziduala ||g - H*fr||^2
% bude jednak proceni snage suma ||eta||^2 = M*N*(sigma^2 + m^2).
% Norma reziduala raste sa gama, pa se gama trazi polovljenjem
% intervala na logaritamskoj skali.
H = psf2otf(PSF, size(g));
G = fft2(g);
P = psf2otf([0 1 0; 1 -4 1; 0 1 0], size(g));
a = -10;  b = 2;                       % log10(gama) u intervalu [1e-10, 1e2]
for k = 1:60
    c = (a + b) / 2;
    gama = 10^c;
    F = conj(H) .* G ./ (abs(H).^2 + gama * abs(P).^2);
    r = g - real(ifft2(H .* F));       % rezidual
    if sum(r(:).^2) < snaga_suma
        a = c;                         % rezidual premali: povecati gama
    else
        b = c;
    end
end
fr = real(ifft2(F));
end
