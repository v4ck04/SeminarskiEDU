function g = lokalni_prag(f, w, metod, par)
% LOKALNI_PRAG Promenljivi (lokalni) prag racunat u prozoru w x w.
%   metod = 'srednja':    g = f > m(x,y) + par
%   metod = 'statistika': g = (f > a*s(x,y)) & (f > b*m(x,y)), par = [a b]
%   gde su m i s lokalna srednja vrednost i standardna devijacija.
h = ones(w) / w^2;
m = imfilter(f, h, 'replicate');
switch metod
    case 'srednja'
        g = f > m + par;
    case 'statistika'
        m2 = imfilter(f.^2, h, 'replicate');
        s = sqrt(max(m2 - m.^2, 0));
        g = (f > par(1) * s) & (f > par(2) * m);
    otherwise
        error('Nepoznat metod: %s', metod);
end
end
