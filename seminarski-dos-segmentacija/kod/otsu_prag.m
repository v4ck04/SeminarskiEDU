function [T, eta, sigmaB2] = otsu_prag(f)
% OTSU_PRAG Otsuov optimalni prag izracunat iz histograma slike.
%   f       - slika u opsegu [0,1] (ili uint8)
%   T       - prag u opsegu [0,1]; segmentacija je g = f > T
%   eta     - mera razdvojivosti klasa, sigmaB^2(k*) / sigmaG^2
%   sigmaB2 - medjuklasna varijansa za svako k = 0..255
L = 256;
f8 = im2uint8(f);
n = accumarray(double(f8(:)) + 1, 1, [L 1]);   % histogram
p = n / sum(n);                                 % normalizovan histogram
i = (0:L-1)';
P1 = cumsum(p);                                 % verovatnoca klase C1
m = cumsum(i .* p);                             % kumulativna srednja vrednost
mG = m(end);                                    % globalna srednja vrednost
sigmaB2 = (mG * P1 - m).^2 ./ max(P1 .* (1 - P1), eps);
maks = max(sigmaB2);
k = mean(find(sigmaB2 == maks)) - 1;           % prosek ako maksimum nije jedinstven
T = k / (L - 1);
sigmaG2 = sum((i - mG).^2 .* p);
eta = maks / sigmaG2;
end
