--
-- PostgreSQL database dump
--


-- Dumped from database version 15.18
-- Dumped by pg_dump version 15.18

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: borrow_book(integer, integer, integer); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.borrow_book(p_book_id integer, p_user_id integer, p_loan_days integer DEFAULT 7) RETURNS TABLE(borrow_id integer, book_id integer, user_id integer, borrow_date date, due_date date)
    LANGUAGE plpgsql
    AS $$
DECLARE
    v_is_available BOOLEAN;
BEGIN
    SELECT is_available INTO v_is_available
    FROM library_books
    WHERE library_books.book_id = p_book_id
    FOR UPDATE;

    IF v_is_available IS NULL THEN
        RAISE EXCEPTION 'ไม่พบหนังสือเล่มนี้ (book_id: %)', p_book_id;
    END IF;

    IF v_is_available = FALSE THEN
        RAISE EXCEPTION 'หนังสือเล่มนี้ถูกยืมอยู่แล้ว';
    END IF;

    UPDATE library_books SET is_available = FALSE WHERE library_books.book_id = p_book_id;

    RETURN QUERY
    INSERT INTO library_borrowings (book_id, user_id, borrow_date, due_date, status)
    VALUES (p_book_id, p_user_id, CURRENT_DATE, CURRENT_DATE + p_loan_days, 'borrowed')
    RETURNING library_borrowings.borrow_id, library_borrowings.book_id, library_borrowings.user_id, library_borrowings.borrow_date, library_borrowings.due_date;
END;
$$;


--
-- Name: return_book(integer); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.return_book(p_borrow_id integer) RETURNS TABLE(borrow_id integer, return_date date, fine_amount numeric, status character varying)
    LANGUAGE plpgsql
    AS $$
DECLARE
    v_book_id INT;
    v_due_date DATE;
    v_status VARCHAR;
    v_days_overdue INT;
    v_fine NUMERIC := 0;
BEGIN
    -- ดึงข้อมูลรายการยืม พร้อม lock ไว้กันชนกัน
    SELECT book_id, due_date, library_borrowings.status
    INTO v_book_id, v_due_date, v_status
    FROM library_borrowings
    WHERE library_borrowings.borrow_id = p_borrow_id
    FOR UPDATE;

    IF v_book_id IS NULL THEN
        RAISE EXCEPTION 'ไม่พบรายการยืมนี้ (borrow_id: %)', p_borrow_id;
    END IF;

    IF v_status = 'returned' THEN
        RAISE EXCEPTION 'รายการยืมนี้ถูกคืนไปแล้ว';
    END IF;

    -- คำนวณค่าปรับถ้าคืนเกินกำหนด
    v_days_overdue := GREATEST(0, CURRENT_DATE - v_due_date);
    v_fine := v_days_overdue * 5;  -- 5 บาท/วัน

    -- อัปเดตรายการยืม
    UPDATE library_borrowings
    SET return_date = CURRENT_DATE,
        fine_amount = v_fine,
        status = 'returned'
    WHERE library_borrowings.borrow_id = p_borrow_id;

    -- อัปเดตสถานะหนังสือกลับเป็นว่าง
    UPDATE library_books SET is_available = TRUE WHERE library_books.book_id = v_book_id;

    RETURN QUERY
    SELECT library_borrowings.borrow_id, library_borrowings.return_date, library_borrowings.fine_amount, library_borrowings.status
    FROM library_borrowings
    WHERE library_borrowings.borrow_id = p_borrow_id;
END;
$$;


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: library_books; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.library_books (
    book_id integer NOT NULL,
    title character varying(255) NOT NULL,
    author character varying(100),
    published_year integer,
    is_available boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT now()
);


--
-- Name: books_book_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.books_book_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: books_book_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.books_book_id_seq OWNED BY public.library_books.book_id;


--
-- Name: library_borrowings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.library_borrowings (
    borrow_id integer NOT NULL,
    book_id integer NOT NULL,
    user_id integer NOT NULL,
    borrow_date date DEFAULT CURRENT_DATE NOT NULL,
    due_date date NOT NULL,
    return_date date,
    fine_amount numeric(10,2) DEFAULT 0,
    status character varying(20) DEFAULT 'borrowed'::character varying NOT NULL,
    created_at timestamp without time zone DEFAULT now(),
    CONSTRAINT borrowings_status_check CHECK (((status)::text = ANY ((ARRAY['borrowed'::character varying, 'returned'::character varying, 'overdue'::character varying])::text[])))
);


--
-- Name: borrowings_borrow_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.borrowings_borrow_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: borrowings_borrow_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.borrowings_borrow_id_seq OWNED BY public.library_borrowings.borrow_id;


--
-- Name: library_users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.library_users (
    user_id integer NOT NULL,
    username character varying(50) NOT NULL,
    password_hash character varying(255) NOT NULL,
    full_name character varying(100) NOT NULL,
    role character varying(20) NOT NULL,
    created_at timestamp without time zone DEFAULT now(),
    CONSTRAINT users_role_check CHECK (((role)::text = ANY ((ARRAY['admin'::character varying, 'librarian'::character varying, 'member'::character varying])::text[])))
);


--
-- Name: users_user_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.users_user_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: users_user_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.users_user_id_seq OWNED BY public.library_users.user_id;


--
-- Name: vw_overdue_borrowings; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.vw_overdue_borrowings AS
 SELECT b.borrow_id,
    bk.title AS book_title,
    u.full_name AS borrower_name,
    b.borrow_date,
    b.due_date,
    (CURRENT_DATE - b.due_date) AS days_overdue,
    ((CURRENT_DATE - b.due_date) * 5) AS estimated_fine
   FROM ((public.library_borrowings b
     JOIN public.library_books bk ON ((b.book_id = bk.book_id)))
     JOIN public.library_users u ON ((b.user_id = u.user_id)))
  WHERE (((b.status)::text = 'borrowed'::text) AND (b.due_date < CURRENT_DATE));


--
-- Name: library_books book_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.library_books ALTER COLUMN book_id SET DEFAULT nextval('public.books_book_id_seq'::regclass);


--
-- Name: library_borrowings borrow_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.library_borrowings ALTER COLUMN borrow_id SET DEFAULT nextval('public.borrowings_borrow_id_seq'::regclass);


--
-- Name: library_users user_id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.library_users ALTER COLUMN user_id SET DEFAULT nextval('public.users_user_id_seq'::regclass);


--
-- Name: library_books books_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.library_books
    ADD CONSTRAINT books_pkey PRIMARY KEY (book_id);


--
-- Name: library_borrowings borrowings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.library_borrowings
    ADD CONSTRAINT borrowings_pkey PRIMARY KEY (borrow_id);


--
-- Name: library_users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.library_users
    ADD CONSTRAINT users_pkey PRIMARY KEY (user_id);


--
-- Name: library_users users_username_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.library_users
    ADD CONSTRAINT users_username_key UNIQUE (username);


--
-- Name: library_borrowings borrowings_book_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.library_borrowings
    ADD CONSTRAINT borrowings_book_id_fkey FOREIGN KEY (book_id) REFERENCES public.library_books(book_id);


--
-- Name: library_borrowings borrowings_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.library_borrowings
    ADD CONSTRAINT borrowings_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.library_users(user_id);


--
-- PostgreSQL database dump complete
--


