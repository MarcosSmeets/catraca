-- buyer_state nasceu como a UF brasileira, dois caracteres. Fora do Brasil a
-- unidade equivalente tem nome por extenso — "Gauteng", "Western Cape" — e o
-- checkout recusava o pedido com value too long, que virava 500 sem pista.
-- venues.administrative_area já guarda o mesmo tipo de dado em VARCHAR(100).
--
-- Alargar um varchar não reescreve a tabela nem pode falhar com o que já está
-- gravado: toda UF de dois caracteres continua válida.
ALTER TABLE orders ALTER COLUMN buyer_state TYPE VARCHAR(100);
