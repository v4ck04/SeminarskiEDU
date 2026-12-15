function fr = inverzni_filtar(g, PSF, prag)
% INVERZNI_FILTAR Direktno (prag = 0) ili pseudoinverzno filtriranje.
% Za |H(u,v)| < prag pojacanje filtra se postavlja na nulu.
if nargin < 3, prag = 0; end
H = psf2otf(PSF, size(g));
W = zeros(size(H));
dobro = abs(H) >= max(prag, eps);
W(dobro) = 1 ./ H(dobro);
fr = real(ifft2(W .* fft2(g)));
end
