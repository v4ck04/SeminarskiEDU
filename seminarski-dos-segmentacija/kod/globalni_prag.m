function [T, br_iter] = globalni_prag(f, dT)
% GLOBALNI_PRAG Osnovni iterativni algoritam za izbor globalnog praga.
%   Polazi od srednje vrednosti slike i ponavlja T = (m1 + m2) / 2
%   dok promena praga ne postane manja od dT.
if nargin < 2, dT = 1e-3; end
T = mean(f(:));
br_iter = 0;
while true
    br_iter = br_iter + 1;
    g = f > T;
    T_novo = 0.5 * (mean(f(g)) + mean(f(~g)));
    if abs(T_novo - T) < dT
        T = T_novo;
        break;
    end
    T = T_novo;
end
end
