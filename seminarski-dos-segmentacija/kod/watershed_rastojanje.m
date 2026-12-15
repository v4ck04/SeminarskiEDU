function L = watershed_rastojanje(BW, h)
% WATERSHED_RASTOJANJE Razdvaja objekte koji se dodiruju u binarnoj slici.
%   Racuna transformaciju rastojanja, menja joj znak tako da centri
%   objekata postanu minimumi basena i primenjuje watershed.
%   h - dubina H-minimum transformacije; h = 0 znaci bez potiskivanja
%       plitkih minimuma
if nargin < 2, h = 1; end
D = -bwdist(~BW);                      % minimumi u centrima objekata
if h > 0
    D = imhmin(D, h);                  % potiskivanje plitkih minimuma
end
L = watershed(D);
L(~BW) = 0;                            % pozadina nije region
end
