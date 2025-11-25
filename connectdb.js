// server.js
const express = require('express');
const mysql = require('mysql2/promise');
const app = express();
const PORT = 3000;

// สร้าง connection pool
const connect = mysql.createPool({
  host: '192.168.1.91',       // IP หรือ hostname ของ MySQL
  user: 'wangchin',            // user ของ MySQL
  password: '11171', // รหัสผ่าน
  database: 'wangchin', // ชื่อฐานข้อมูล
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

  const sql1 =(`SELECT
  v.vstdate,
  v.hn,
  Concat(p.pname, p.fname, ' ', p.lname) AS fullname,
  d.NAME AS drug,
  op.unitprice,
  op.sum_price,
  op.qty,
  d.units,
  v.pttype,
  pt.NAME,
  doc.NAME AS doctor 
FROM
  vn_stat v
  LEFT JOIN pttype pt ON pt.pttype = v.pttype
  LEFT JOIN ovst o ON o.vn = v.vn
  LEFT JOIN opitemrece op ON op.vn = v.vn
  LEFT JOIN drugitems d ON d.icode = op.icode
  LEFT JOIN patient p ON p.hn = v.hn
  LEFT JOIN doctor doc ON doc.CODE = o.doctor 
WHERE
  v.vstdate BETWEEN '2025-01-01' AND '2025-02-01' 
  AND o.main_dep = '006' 
--   AND d.drugcategory = 'สมุนไพร' 
ORDER BY
  v.vstdate,
  v.vn
  `)

  const sql2 = (`SELECT
  o.vstdate,
  o.hn,
  n.icode,
  n.NAME,
  o.sum_price,
  p.pttype,
  p.NAME AS pttype_name,
  d.NAME AS doctor 
FROM
  nondrugitems n
  LEFT JOIN opitemrece o ON o.icode = n.icode
  LEFT JOIN patient pt ON o.hn = pt.hn
  LEFT JOIN ovst ov ON o.vn = ov.vn
  LEFT JOIN vn_stat v ON o.vn = v.vn
  LEFT JOIN pttype p ON p.pttype = o.pttype
  LEFT JOIN doctor d ON ov.doctor = d.CODE 
WHERE
  n.icode IN (
    '3000806',
    '3000807',
    '3003353',
    '3003357',
    '3005879',
    '3005880',
    '3005881'
    ) 
 
ORDER BY
  v.vstdate`)


// API: ดึงข้อมูลทั้งหมดจากตาราง patients
app.post('/patients', async (req, res) => {
  try {
    const [rows] = await connect.query(sql2);

    res.json(rows); // ส่งออกเป็น JSON
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// เริ่มต้น server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});