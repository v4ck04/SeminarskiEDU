function [F, P, R] = ocena_ivica(E, G, tol)
% OCENA_IVICA Poredi detektovane ivice E sa tacnim ivicama G.
%   Piksel ivice je pogodak ako je na rastojanju najvise tol piksela
%   od piksela druge mape. P - preciznost, R - odziv, F - F-mera.
if nargin < 3, tol = 2; end
se = strel('square', 2 * tol + 1);
GD = imdilate(G, se);                  % tolerancija oko tacnih ivica
ED = imdilate(E, se);                  % tolerancija oko detektovanih ivica
P = nnz(E & GD) / max(nnz(E), 1);      % udeo detektovanih koji su tacni
R = nnz(G & ED) / max(nnz(G), 1);      % udeo tacnih koji su pronadjeni
F = 2 * P * R / max(P + R, eps);
end
