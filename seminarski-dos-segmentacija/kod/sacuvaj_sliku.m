function sacuvaj_sliku(x, ime)
% SACUVAJ_SLIKU Upisuje sliku (opseg [0,1], logicku ili RGB) u folder rezultati.
if ~exist('rezultati', 'dir'), mkdir('rezultati'); end
if ~isa(x, 'uint8')
    x = im2uint8(min(max(double(x), 0), 1));
end
imwrite(x, fullfile('rezultati', ime));
end
