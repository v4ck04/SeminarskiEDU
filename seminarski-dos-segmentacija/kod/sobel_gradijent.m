function [M, alfa, gx, gy] = sobel_gradijent(f)
% SOBEL_GRADIJENT Gradijent slike pomocu Sobelovih maski.
%   M    - intenzitet (modul) gradijenta
%   alfa - pravac gradijenta u stepenima, izracunat funkcijom atan2
sx = [-1 -2 -1; 0 0 0; 1 2 1];         % izvod po x (po vrstama)
sy = sx';                              % izvod po y (po kolonama)
gx = imfilter(f, sx, 'replicate');    % korelacija, kao u izrazu za g_x
gy = imfilter(f, sy, 'replicate');
M = sqrt(gx.^2 + gy.^2);
alfa = atan2(gy, gx) * 180 / pi;
end
