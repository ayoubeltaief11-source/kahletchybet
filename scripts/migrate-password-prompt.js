const postgres = require('postgres');

async function migrate() {
  const sql = postgres(process.env.POSTGRES_URL);
  
  try {
    // التحقق من وجود العمود
    const check = await sql
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'users' AND column_name = 'password_prompt_shown'
    ;
    
    if (check.length === 0) {
      // إضافة العمود إذا لم يكن موجوداً
      await sql
        ALTER TABLE users 
        ADD COLUMN password_prompt_shown BOOLEAN NOT NULL DEFAULT false
      ;
      console.log('✓ Added password_prompt_shown column to users table');
    } else {
      console.log('✓ Column password_prompt_shown already exists');
    }
    
    // التحقق من البيانات
    const stats = await sql
      SELECT 
        COUNT(*) as total,
        COUNT(CASE WHEN password_prompt_shown = true THEN 1 END) as shown_count,
        COUNT(CASE WHEN must_change_password = true THEN 1 END) as must_change_count
      FROM users
    ;
    
    console.log('✓ Database stats:', stats[0]);
    
  } catch (error) {
    console.error('Migration failed:', error.message);
    process.exit(1);
  } finally {
    await sql.end();
  }
}

migrate();
