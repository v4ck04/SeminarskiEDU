function [f, PSF, g, gb, sum_slika] = napravi_degradaciju(sigma2, granice)
% NAPRAVI_DEGRADACIJU Ucitava test sliku i pravi zamucenu, zasumljenu sliku
% prema modelu g = h * f + eta.
%   sigma2  - varijansa aditivnog Gausovog suma (podrazumevano 1e-4)
%   granice - nacin konvolucije na ivicama: 'circular' ili 'replicate'
if nargin < 1, sigma2 = 1e-4; end
if nargin < 2, granice = 'circular'; end
f = im2double(imread('kamera.png'));        % originalna slika, opseg [0,1]
PSF = fspecial('motion', 21, 11);           % 21 piksel pod uglom 11 stepeni
gb = imfilter(f, PSF, 'conv', granice);     % zamucena slika bez suma
rng(0);                                     % ponovljiv sum
sum_slika = sqrt(sigma2) * randn(size(f));  % aditivni Gausov sum
g = gb + sum_slika;                         % degradirana slika
end
