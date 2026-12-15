function [f, maska, ivice] = sinteticka_slika()
% SINTETICKA_SLIKA Pravi test sliku 256 x 256 sa dva objekta poznatih granica.
%   f     - slika u opsegu [0,1]: pozadina 0.2, pravougaonik 0.8, krug 0.55
%   maska - logicka maska objekata (tacna segmentacija)
%   ivice - logicka mapa tacnih ivica (granicni pikseli objekata)
[x, y] = meshgrid(1:256, 1:256);
pravougaonik = (y >= 40 & y <= 140 & x >= 30 & x <= 120);
krug = (x - 170).^2 + (y - 165).^2 <= 55^2;
f = 0.2 * ones(256);
f(krug) = 0.55;
f(pravougaonik) = 0.8;
maska = pravougaonik | krug;
ivice = bwperim(pravougaonik) | bwperim(krug);
end
