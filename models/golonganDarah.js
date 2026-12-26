module.exports = (sequelize, DataTypes) => {
    const GolonganDarah = sequelize.define("GolonganDarah", {
        id_golongan: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        nama_golongan: {
            type: DataTypes.STRING(5),
            allowNull: false,
            unique: true
        }
    }, {
        tableName: "golongan_darah",
        timestamps: false
    });

    GolonganDarah.associate = (models) => {
        GolonganDarah.hasMany(models.KantongDarah, {
            foreignKey: "id_golongan",
            onDelete: "RESTRICT"
        });
    };

    return GolonganDarah;
};
