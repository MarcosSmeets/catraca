-- Volta ao tamanho de uma UF. Truncar é deliberado: um estado com nome por
-- extenso não cabe, e falhar a migração de volta seria pior.
UPDATE orders SET buyer_state = left(buyer_state, 2) WHERE length(buyer_state) > 2;
ALTER TABLE orders ALTER COLUMN buyer_state TYPE VARCHAR(2);
