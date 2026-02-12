-- RPC to top-up balance atomically. Runs with SECURITY DEFINER so it can
-- update "Users Info" even if RLS blocks direct UPDATE. Only updates the row
-- for auth.uid(), so it's safe.
CREATE OR REPLACE FUNCTION topup_balance(p_amount NUMERIC)
RETURNS TABLE(new_balance NUMERIC, ok BOOLEAN)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID;
  v_new NUMERIC;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN
    RETURN QUERY SELECT NULL::NUMERIC, FALSE;
    RETURN;
  END IF;

  UPDATE "Users Info"
  SET current_balance = COALESCE(current_balance, 0) + p_amount
  WHERE user_id = v_uid;

  IF NOT FOUND THEN
    RETURN QUERY SELECT NULL::NUMERIC, FALSE;
    RETURN;
  END IF;

  SELECT current_balance INTO v_new
  FROM "Users Info"
  WHERE user_id = v_uid;

  RETURN QUERY SELECT v_new, TRUE;
END;
$$;
