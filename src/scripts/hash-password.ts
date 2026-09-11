import * as bcrypt from 'bcrypt'

const password = process.argv[2] || 'admin123'
bcrypt.hash(password, 10).then((hash) => {
    console.log(hash)
})