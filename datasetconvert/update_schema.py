import sqlite3

def rebuild_database():
    # The 'r' tells Python to treat backslashes as literal text
    PATH = r"C:\Users\student2\BreastCancerDetection\backend\src\medical_system.db"
    conn = sqlite3.connect(PATH)
    cursor = conn.cursor()

    # 1. Drop old tables to prevent conflicts
    cursor.execute('DROP TABLE IF EXISTS people')
    
    # 2. Create the Unified Table
    cursor.execute('''
        CREATE TABLE people (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            role TEXT CHECK(role IN ('DOCTOR', 'PATIENT')) NOT NULL,
            specialty TEXT,
            email TEXT
        )
    ''')

    # 3. Insert Initial Data (The "Seed")
    # This ensures your sidebar isn't empty!
    users = [
        ('DOC-001', 'Dr. Hayder', 'DOCTOR', 'Radiology', 'hayder@hospital.com'),
        ('P-1001', 'Alice Vance', 'PATIENT', None, 'alice@test.com'),
        ('P-1002', 'Gordon Freeman', 'PATIENT', None, 'gordon@test.com')
    ]
    
    cursor.executemany('INSERT INTO people VALUES (?,?,?,?,?)', users)
    
    conn.commit()
    conn.close()
    print("✅ Database Rebuilt! Dr. Hayder and 2 Patients added to 'people' table.")

if __name__ == "__main__":
    rebuild_database()