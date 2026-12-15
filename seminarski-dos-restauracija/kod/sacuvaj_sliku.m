function sacuvaj_sliku(x, ime)
% SACUVAJ_SLIKU Upisuje sliku (opseg [0,1]) u folder rezultati.
if ~exist('rezultati', 'dir'), mkdir('rezultati'); end
imwrite(im2uint8(min(max(x, 0), 1)), fullfile('rezultati', ime));
end
