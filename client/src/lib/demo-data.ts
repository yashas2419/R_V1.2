const demoData = {
  students: [
    // LKG - 2 students
    { students: { name: "Ajay Manjunath", grade: "LKG", section: "A", admissionNumber: "STU001" }},
    { students: { name: "Jagdish Kaur", grade: "LKG", section: "B", admissionNumber: "STU002" }},
    
    // UKG - 2 students
    { students: { name: "Kimaya Raval", grade: "UKG", section: "A", admissionNumber: "STU003" }},
    { students: { name: "Manvitha Salian", grade: "UKG", section: "B", admissionNumber: "STU004" }},
    
    // mont1 - 2 students
    { students: { name: "Girish Gamskar", grade: "mont1", section: "A", admissionNumber: "STU005" }},
    { students: { name: "Ayush Bal", grade: "mont1", section: "B", admissionNumber: "STU006" }},
    
    // mont2 - 2 students
    { students: { name: "Pooja Dsouza", grade: "mont2", section: "A", admissionNumber: "STU007" }},
    { students: { name: "Jeet Ramesh", grade: "mont2", section: "B", admissionNumber: "STU008" }},
    
    // 1 - 2 students
    { students: { name: "Parimala Dhamdhame", grade: "1", section: "A", admissionNumber: "STU009" }},
    { students: { name: "Sonika Nair", grade: "1", section: "B", admissionNumber: "STU010" }},
    
    // 2 - 2 students
    { students: { name: "Shambhavi Kumar", grade: "2", section: "A", admissionNumber: "STU011" }},
    { students: { name: "Niva Gamskar", grade: "2", section: "B", admissionNumber: "STU012" }},
    
    // 3 - 2 students
    { students: { name: "Krish Kaur", grade: "3", section: "A", admissionNumber: "STU013" }},
    { students: { name: "Devashree Salian", grade: "3", section: "B", admissionNumber: "STU014" }},
    
    // 4 - 2 students
    { students: { name: "Mangala Gatty", grade: "4", section: "A", admissionNumber: "STU015" }},
    { students: { name: "Richa Mathew", grade: "4", section: "B", admissionNumber: "STU016" }},
    
    // 5 - 2 students
    { students: { name: "Veer Mathew", grade: "5", section: "A", admissionNumber: "STU017" }},
    { students: { name: "Fitan Nair", grade: "5", section: "B", admissionNumber: "STU018" }},
    
    // 6 - 2 students
    { students: { name: "Naksh Keshri", grade: "6", section: "A", admissionNumber: "STU019" }},
    { students: { name: "Baljiwan Bhoja", grade: "6", section: "B", admissionNumber: "STU020" }},
    
    // 7 - 2 students
    { students: { name: "Chatura Prabhu", grade: "7", section: "A", admissionNumber: "STU021" }},
    { students: { name: "Rushali Saldanha", grade: "7", section: "B", admissionNumber: "STU022" }},
    
    // 8 - 2 students
    { students: { name: "Mahika Jain", grade: "8", section: "A", admissionNumber: "STU023" }},
    { students: { name: "Madhumita Naik", grade: "8", section: "B", admissionNumber: "STU024" }},
    
    // 9 - 2 students
    { students: { name: "Balhaar Bhat", grade: "9", section: "A", admissionNumber: "STU025" }},
    { students: { name: "Yatan Gupta", grade: "9", section: "B", admissionNumber: "STU026" }},
    
    // 10 - 2 students
    { students: { name: "Mishka Mugeraya", grade: "10", section: "A", admissionNumber: "STU027" }},
    { students: { name: "Utkarsh Kavser", grade: "10", section: "B", admissionNumber: "STU028" }},
    
    // 11 - 2 students
    { students: { name: "Suhasini Bansal", grade: "11", section: "A", admissionNumber: "STU029" }},
    { students: { name: "Meenakshi Gugale", grade: "11", section: "B", admissionNumber: "STU030" }},
  ],
  teachers: [
    // Nursery - 4 teachers
    { 
      teachers: { 
        name: "Vaani Gugale", 
        teacherId: "T001", 
        category: "Nursery", 
        experience: "8 years",
        qualification: "B.Ed, Montessori Trained",
        email: "vaani.gugale@example.com",
        phone: "7004358769",
        classTeacherOf: "LKG-A",
        subjectTeacherOf: ["Art", "Music"]
      }
    },
    { 
      teachers: { 
        name: "Girindra Mathew", 
        teacherId: "T002", 
        category: "Nursery", 
        experience: "6 years",
        qualification: "M.Ed, Child Development",
        email: "girindra.mathew@example.com",
        phone: "7985149757",
        classTeacherOf: "UKG-B",
        subjectTeacherOf: ["Physical Education"]
      }
    },
    { 
      teachers: { 
        name: "Sai Naik", 
        teacherId: "T003", 
        category: "Nursery", 
        experience: "7 years",
        qualification: "B.Ed, ESL Certified",
        email: "sai.naik@example.com",
        phone: "8727177089",
        classTeacherOf: "LKG-B",
        subjectTeacherOf: ["English"]
      }
    },
    { 
      teachers: { 
        name: "Arin Manjunath", 
        teacherId: "T004", 
        category: "Nursery", 
        experience: "5 years",
        qualification: "B.Sc Math, B.Ed",
        email: "arin.manjunath@example.com",
        phone: "8704303488",
        classTeacherOf: "UKG-A",
        subjectTeacherOf: ["Mathematics"]
      }
    },
    
    // Montessori - 4 teachers
    { 
      teachers: { 
        name: "Ishita Dhamdhame", 
        teacherId: "T005", 
        category: "Montessori", 
        experience: "10 years",
        qualification: "AMI Trained, B.Ed",
        email: "ishita.dhamdhame@example.com",
        phone: "7533027149",
        classTeacherOf: "mont1-A",
        subjectTeacherOf: ["Science", "Nature Studies"]
      }
    },
    { 
      teachers: { 
        name: "Siddharth Patil", 
        teacherId: "T006", 
        category: "Montessori", 
        experience: "9 years",
        qualification: "Montessori Diploma",
        email: "siddharth.patil@example.com",
        phone: "7157078364",
        classTeacherOf: "mont2-B",
        subjectTeacherOf: ["Practical Life", "Art"]
      }
    },
    { 
      teachers: { 
        name: "Dhiraj Shet", 
        teacherId: "T007", 
        category: "Montessori", 
        experience: "7 years",
        qualification: "B.Ed, Montessori Trained",
        email: "dhiraj.shet@example.com",
        phone: "8209146212",
        classTeacherOf: "mont1-B",
        subjectTeacherOf: ["Mathematics", "Language"]
      }
    },
    { 
      teachers: { 
        name: "Geetha Babu", 
        teacherId: "T008", 
        category: "Montessori", 
        experience: "8 years",
        qualification: "M.A Education, Montessori",
        email: "geetha.babu@example.com",
        phone: "9815100945",
        classTeacherOf: "mont2-A",
        subjectTeacherOf: ["Geography", "History"]
      }
    },
    
    // Primary - 4 teachers
    { 
      teachers: { 
        name: "Aishwarya Chavare", 
        teacherId: "T009", 
        category: "Primary", 
        experience: "12 years",
        qualification: "M.Ed, Primary Teaching",
        email: "aishwarya.chavare@example.com",
        phone: "9820279329",
        classTeacherOf: "1-A",
        subjectTeacherOf: ["English", "Social Studies"]
      }
    },
    { 
      teachers: { 
        name: "Abhimanyu Keshri", 
        teacherId: "T010", 
        category: "Primary", 
        experience: "11 years",
        qualification: "M.Sc Math, B.Ed",
        email: "abhimanyu.keshri@example.com",
        phone: "7247167543",
        classTeacherOf: "2-B",
        subjectTeacherOf: ["Mathematics", "Science"]
      }
    },
    { 
      teachers: { 
        name: "Archana Chiplunkar", 
        teacherId: "T011", 
        category: "Primary", 
        experience: "9 years",
        qualification: "M.A English, B.Ed",
        email: "archana.chiplunkar@example.com",
        phone: "9111122039",
        classTeacherOf: "3-A",
        subjectTeacherOf: ["English", "Hindi"]
      }
    },
    { 
      teachers: { 
        name: "Harshitha Kaur", 
        teacherId: "T012", 
        category: "Primary", 
        experience: "8 years",
        qualification: "B.Sc Environmental Science, B.Ed",
        email: "harshitha.kaur@example.com",
        phone: "8643977148",
        classTeacherOf: "4-B",
        subjectTeacherOf: ["Science", "EVS"]
      }
    },
    
    // Higher Primary - 4 teachers
    { 
      teachers: { 
        name: "Savitha Uchil", 
        teacherId: "T013", 
        category: "Higher Primary", 
        experience: "15 years",
        qualification: "M.Sc Math, M.Ed",
        email: "savitha.uchil@example.com",
        phone: "8173689352",
        classTeacherOf: "5-A",
        subjectTeacherOf: ["Mathematics", "Physics"]
      }
    },
    { 
      teachers: { 
        name: "Chinmayee Padmanabha", 
        teacherId: "T014", 
        category: "Higher Primary", 
        experience: "13 years",
        qualification: "M.A History, B.Ed",
        email: "chinmayee.padmanabha@example.com",
        phone: "9651216653",
        classTeacherOf: "6-B",
        subjectTeacherOf: ["History", "Geography", "Civics"]
      }
    },
    { 
      teachers: { 
        name: "Adhira Sullad", 
        teacherId: "T015", 
        category: "Higher Primary", 
        experience: "14 years",
        qualification: "M.A English, M.A Hindi, B.Ed",
        email: "adhira.sullad@example.com",
        phone: "7077340090",
        classTeacherOf: "7-A",
        subjectTeacherOf: ["English", "Hindi", "Sanskrit"]
      }
    },
    { 
      teachers: { 
        name: "Sowjanya Holla", 
        teacherId: "T016", 
        category: "Higher Primary", 
        experience: "12 years",
        qualification: "M.Sc Biology, B.Ed",
        email: "sowjanya.holla@example.com",
        phone: "8366707828",
        classTeacherOf: "7-B",
        subjectTeacherOf: ["Biology", "Chemistry", "Physics"]
      }
    },
    
    // High School - 4 teachers
    { 
      teachers: { 
        name: "Avni Nagane", 
        teacherId: "T017", 
        category: "High School", 
        specialization: "Physics",
        experience: "18 years",
        qualification: "M.Sc Physics, PhD",
        email: "avni.nagane@example.com",
        phone: "7837834529",
        classTeacherOf: "8-A",
        subjectTeacherOf: ["Physics"]
      }
    },
    { 
      teachers: { 
        name: "Rakshitha Anchan", 
        teacherId: "T018", 
        category: "High School", 
        specialization: "Chemistry",
        experience: "16 years",
        qualification: "M.Sc Chemistry, B.Ed",
        email: "rakshitha.anchan@example.com",
        phone: "9457774415",
        classTeacherOf: "9-B",
        subjectTeacherOf: ["Chemistry"]
      }
    },
    { 
      teachers: { 
        name: "Shaurya Dhamdhame", 
        teacherId: "T019", 
        category: "High School", 
        specialization: "Mathematics",
        experience: "20 years",
        qualification: "M.Sc Math, PhD",
        email: "shaurya.dhamdhame@example.com",
        phone: "8146977110",
        classTeacherOf: "10-A",
        subjectTeacherOf: ["Mathematics", "Statistics"]
      }
    },
    { 
      teachers: { 
        name: "Anika Dhamdhame", 
        teacherId: "T020", 
        category: "High School", 
        specialization: "English Literature",
        experience: "17 years",
        qualification: "M.A English, B.Ed",
        email: "anika.dhamdhame@example.com",
        phone: "7741161646",
        classTeacherOf: "10-B",
        subjectTeacherOf: ["English", "Literature"]
      }
    },
    
    // PUC - 4 teachers
    { 
      teachers: { 
        name: "Aparna Bal", 
        teacherId: "T021", 
        category: "PUC", 
        specialization: "Commerce",
        experience: "22 years",
        qualification: "M.Com, CA, B.Ed",
        email: "aparna.bal@example.com",
        phone: "8508442118",
        classTeacherOf: "11-A",
        subjectTeacherOf: ["Accountancy", "Business Studies"]
      }
    },
    { 
      teachers: { 
        name: "Arjun Shroff", 
        teacherId: "T022", 
        category: "PUC", 
        specialization: "Economics",
        experience: "19 years",
        qualification: "M.A Economics, B.Ed",
        email: "arjun.shroff@example.com",
        phone: "7987208014",
        classTeacherOf: "11-B",
        subjectTeacherOf: ["Economics", "Statistics"]
      }
    },
    { 
      teachers: { 
        name: "Anusha Anchan", 
        teacherId: "T023", 
        category: "PUC", 
        specialization: "Computer Science",
        experience: "15 years",
        qualification: "MCA, B.Ed",
        email: "anusha.anchan@example.com",
        phone: "7444218586",
        classTeacherOf: "12-A",
        subjectTeacherOf: ["Computer Science", "Information Technology"]
      }
    },
    { 
      teachers: { 
        name: "Saheli Prajapati", 
        teacherId: "T024", 
        category: "PUC", 
        specialization: "Biology",
        experience: "21 years",
        qualification: "M.Sc Biotechnology, PhD",
        email: "saheli.prajapati@example.com",
        phone: "9276641351",
        classTeacherOf: "12-B",
        subjectTeacherOf: ["Biology", "Biotechnology"]
      }
    },
  ]
};

// Export for use in the application
export default demoData;
