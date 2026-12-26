module.exports = (sequelize, DataTypes) => {
    const Pengguna = sequelize.define("Pengguna", {
        id_pengguna: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        nama: {
            type: DataTypes.STRING(100),
            allowNull: false
        },
        username: {
            type: DataTypes.STRING(50),
            allowNull: false,
            unique: true
        },
        password_hash: {
            type: DataTypes.STRING(255),
            allowNull: false
        },
        role: {
            type: DataTypes.STRING(20),
            allowNull: false,
            defaultValue: "Petugas"
        }
    }, {
        tableName: "pengguna",
        timestamps: false
    });

    Pengguna.associate = (models) => {
        Pengguna.hasMany(models.KantongDarah, {
            foreignKey: "id_pengguna",
            onDelete: "RESTRICT"
        });
    };

    return Pengguna;
};
