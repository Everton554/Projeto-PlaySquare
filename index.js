
const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require("path");

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(express.static('public'));

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'root',
  database: 'playsquare'
});

db.connect(err => {
  if (err) {
    console.error('Erro ao conectar ao MySQL:', err);
    return;
  }
  console.log('Conectado ao MySQL!');
});


// -------------------------------
// ROTAS DE LOGIN / HOME
// -------------------------------

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
  });
  

app.post('/index', (req, res) => {
  const { email, senha } = req.body;

  if (!email || !senha) {
    return res.status(400).send('Preencha todos os campos');
  }

  const sql = 'SELECT * FROM cadastro WHERE email = ? AND senha = ?';
  db.query(sql, [email, senha], (err, results) => {
    if (err) return res.status(500).send('Erro no login');

    if (results.length > 0) {
      return res.redirect(`/eventos?email=${encodeURIComponent(email)}`);
    } else {
      return res.status(401).send('Email ou senha incorretos');
    }
  });
});




// -------------------------------
// ROTAS DE CADASTRO
// -------------------------------

app.get('/cadastro', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'cadastro.html'));
});

app.post('/cadastrar', (req, res) => {
  const { nome, email, senha } = req.body;

  if (!nome || !email || !senha) {
    return res.status(400).json({ error: 'Preencha todos os campos' });
  }

  const insert = 'INSERT INTO cadastro (nome, email, senha) VALUES (?, ?, ?)';
  db.query(insert, [nome, email, senha], (err) => {
    if (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ error: 'Email já cadastrado' });
      }
      return res.status(500).json({ error: 'Erro no cadastro' });
    }
    res.redirect('/eventos');
  });
});

// -------------------------------
// ROTAS DE EVENTOS
// -------------------------------

app.get('/eventos', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'eventos.html'));
});

app.post('/eventos', (req, res) => {
  const { titulo, descricao, local, cidade, data_evento, criador_id, premio, observacoes, vagas } = req.body;

  // Validação simples
  if (!titulo || !local || !cidade || !data_evento || !criador_id) {
    return res.status(400).json({ error: 'Preencha todos os campos obrigatórios' });
  }

  const insert = `
  INSERT INTO eventos (titulo, descricao, local, cidade, data_evento, criador_id, premio, observacoes, vagas)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(insert, [titulo, descricao, local, cidade, data_evento, criador_id, premio, observacoes, vagas], (err) => {
    if (err) {
      console.error('Erro ao cadastrar evento:', err);
      return res.status(500).json({ error: 'Erro ao cadastrar evento' });
    }
    res.redirect('/eventos');
  });
});

// Página de eventos disponíveis
app.get('/eventosDisponiveis', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'eventosDisponiveis.html'));
});

// API para listar eventos (precisa estar fora da rota acima)
app.get('/api/eventos', (req, res) => {
  const sql = 'SELECT * FROM eventos ORDER BY data_evento ASC';
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Erro ao buscar eventos:', err);
      return res.status(500).json({ error: 'Erro ao buscar eventos' });
    }
    res.json(results);
  });
});


app.listen(3000, () => {
  console.log('Servidor rodando na porta http://localhost:3000');
});
