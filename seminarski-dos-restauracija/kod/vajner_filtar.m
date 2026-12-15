function fr = vajner_filtar(g, PSF, K)
% VAJNER_FILTAR Vajnerov filter u frekvencijskom domenu.
%   K - odnos snaga suma i signala: skalar (parametarski filter)
%       ili matrica Seta(u,v)./Sf(u,v) iste velicine kao slika.
H = psf2otf(PSF, size(g));
W = conj(H) ./ max(abs(H).^2 + K, eps);   % eps sprecava deljenje nulom
fr = real(ifft2(W .* fft2(g)));
end
