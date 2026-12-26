module.exports = (sequelize, DataTypes) => {
    const SumberDarah = sequelize.define("SumberDarah", {
        id_sumber: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        nama_sumber: {
            type: DataTypes.STRING(100),
            allowNull: false,
            unique: true
        },
        alamat: {
            type: DataTypes.TEXT,
            allowNull: false
        },
        kontak: {
            type: DataTypes.STRING(30),
            allowNull: false
        }
    }, {
        tableName: "sumber_darah",
        timestamps: false
    });

    SumberDarah.associate = (models) => {
        SumberDarah.hasMany(models.KantongDarah, {
            foreignKey: "id_sumber",
            onDelete: "RESTRICT"
        });
    };

    return SumberDarah;
};
