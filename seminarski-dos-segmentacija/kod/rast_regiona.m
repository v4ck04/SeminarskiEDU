function [R, br] = rast_regiona(f, seme, T, kriterijum)
% RAST_REGIONA Segmentacija rastom regiona iz jednog semena (8-susedstvo).
%   f          - slika u opsegu [0,1]
%   seme       - koordinate semena [vrsta kolona]
%   T          - dozvoljeno odstupanje intenziteta
%   kriterijum - 'seme':   |f(p) - f(seme)| <= T
%                'srednja': |f(p) - srednja vrednost regiona| <= T
%   R  - logicka maska regiona, br - broj piksela u regionu
if nargin < 4, kriterijum = 'srednja'; end
[M, N] = size(f);
R = false(M, N);
red = zeros(M * N, 2);                 % red (FIFO) piksela za obradu
red(1, :) = seme;  glava = 1;  rep = 1;
R(seme(1), seme(2)) = true;
zbir = f(seme(1), seme(2));  br = 1;
v0 = f(seme(1), seme(2));
pomeraji = [-1 -1; -1 0; -1 1; 0 -1; 0 1; 1 -1; 1 0; 1 1];
while glava <= rep
    p = red(glava, :);  glava = glava + 1;
    for k = 1:8
        q = p + pomeraji(k, :);
        if q(1) < 1 || q(1) > M || q(2) < 1 || q(2) > N || R(q(1), q(2))
            continue;
        end
        if strcmp(kriterijum, 'seme')
            ref = v0;
        else
            ref = zbir / br;           % tekuca srednja vrednost regiona
        end
        if abs(f(q(1), q(2)) - ref) <= T
            R(q(1), q(2)) = true;
            rep = rep + 1;  red(rep, :) = q;
            zbir = zbir + f(q(1), q(2));  br = br + 1;
        end
    end
end
end
