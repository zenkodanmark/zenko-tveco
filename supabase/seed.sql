-- Seed (kun admins, ingen sager)
insert into employees (id, name, role, language, pin, initials, payroll_no) values
  ('emp-ole', 'Ole', 'mester', 'da', '1307', 'OL', null),
  ('emp-emilia', 'Emilia', 'mester', 'da', '2580', 'EM', null)
on conflict (id) do update set name = excluded.name, role = excluded.role, language = excluded.language, pin = excluded.pin, initials = excluded.initials, payroll_no = excluded.payroll_no;
