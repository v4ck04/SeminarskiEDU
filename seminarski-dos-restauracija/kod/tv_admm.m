function fr = tv_admm(g, PSF, lambda, rho, broj_iter)
% TV_ADMM Dekonvolucija sa regularizacijom totalnom varijacijom:
%   min 0.5*||h*f - g||^2 + lambda*(||Dx f||_1 + ||Dy f||_1)
% resava se metodom ADMM (alternating direction method of multipliers).
if nargin < 4, rho = 10 * lambda; end
if nargin < 5, broj_iter = 100; end
sz = size(g);
H  = psf2otf(PSF, sz);
Dx = psf2otf([1 -1], sz);              % horizontalna razlika
Dy = psf2otf([1; -1], sz);             % vertikalna razlika
HtG = conj(H) .* fft2(g);
imenilac = abs(H).^2 + rho * (abs(Dx).^2 + abs(Dy).^2);
zx = zeros(sz); zy = zeros(sz); ux = zeros(sz); uy = zeros(sz);
prag = lambda / rho;
meko = @(v) sign(v) .* max(abs(v) - prag, 0);   % meko pragovanje
for k = 1:broj_iter
    % 1) f-korak: linearni sistem resen u frekvencijskom domenu
    Fr = (HtG + rho * (conj(Dx) .* fft2(zx - ux) + conj(Dy) .* fft2(zy - uy))) ...
         ./ imenilac;
    dx = real(ifft2(Dx .* Fr));
    dy = real(ifft2(Dy .* Fr));
    % 2) z-korak: meko pragovanje gradijenta
    zx = meko(dx + ux);
    zy = meko(dy + uy);
    % 3) azuriranje dualnih promenljivih
    ux = ux + dx - zx;
    uy = uy + dy - zy;
end
fr = real(ifft2(Fr));
end
