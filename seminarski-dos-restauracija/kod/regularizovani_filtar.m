function fr = regularizovani_filtar(g, PSF, gama, tip)
% REGULARIZOVANI_FILTAR Tihonovljeva regularizacija u frekvencijskom domenu:
%   min ||g - Hf||^2 + gama*||Lf||^2
%   tip = 'laplasijan' : L je Laplasov operator (filter CLS)
%   tip = 'identitet'  : L = I (Tihonovljeva regularizacija nultog reda)
if nargin < 4, tip = 'laplasijan'; end
H = psf2otf(PSF, size(g));
if strcmp(tip, 'laplasijan')
    P = psf2otf([0 1 0; 1 -4 1; 0 1 0], size(g));
else
    P = ones(size(g));
end
W = conj(H) ./ (abs(H).^2 + gama * abs(P).^2);
fr = real(ifft2(W .* fft2(g)));
end
